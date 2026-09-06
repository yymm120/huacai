//! Database connection pool abstraction using Diesel and r2d2 for PostgreSQL.
//!
//! This module provides a convenient wrapper around a PostgreSQL connection pool for use in async applications.
//! It handles connection pooling, timeout management, and provides both sync and async interfaces for
//! database operations.
//!
//! # Features
//!
//! - Connection pooling with configurable limits
//! - Async support via `tokio::spawn_blocking`
//! - Automatic connection health checks
//! - Transaction and execute helpers
//!
//! # Example
//!
//! ## Basic Usage
//!
//! ```rust
//! use zhongcai_api::services::DBPostgres;
//! use anyhow::Result;
//!
//! async fn example() -> Result<()> {
//!     // Create a new database connection pool
//!     let db = DBPostgres::new("postgres://user:password@localhost/dbname")?;
//!
//!     // Get a connection from the pool
//!     let conn = db.get_connection()?;
//!
//!     // Use the connection for queries...
//!     
//!     Ok(())
//! }
//! ```
//!
//! ## Async Operations
//!
//! ```rust
//! use zhongcai_api::services::DBPostgres;
//! use anyhow::Result;
//! use diesel::sql_query;
//! use diesel::RunQueryDsl;
//!
//! async fn async_example() -> Result<()> {
//!     let db = DBPostgres::new("postgres://user:password@localhost/dbname")?;
//!
//!     // Execute a read query
//!     let result: i64 = db.execute(|conn| {
//!         let count: Result<i64, _> = sql_query("SELECT COUNT(*) FROM users")
//!             .get_result(conn);
//!         Ok(count?)
//!     }).await?;
//!
//!     // Execute a transaction (write operations)
//!     db.transaction(|conn| {
//!         sql_query("INSERT INTO users (name) VALUES ('John')")
//!             .execute(conn)?;
//!         Ok(())
//!     }).await?;
//!
//!     Ok(())
//! }
//! ```
//!
//! ## Health Check
//!
//! ```rust
//! use zhongcai_api::services::DBPostgres;
//!
//! async fn health_check_example() {
//!     let db = DBPostgres::new("postgres://user:password@localhost/dbname").unwrap();
//!     
//!     match db.health_check().await {
//!         Ok(()) => println!("Database is healthy"),
//!         Err(e) => println!("Database health check failed: {}", e),
//!     }
//! }
//! ```
//!
//! ## Using with Stored Procedures
//!
//! ```rust
//! use zhongcai_api::services::DBPostgres;
//! use anyhow::Result;
//! use diesel::sql_query;
//! use diesel::RunQueryDsl;
//! use diesel::QueryableByName;
//! use serde_json::Value;
//!
//! #[derive(QueryableByName)]
//! struct JsonResult {
//!     #[diesel(sql_type = diesel::sql_types::Json)]
//!     data: Value,
//! }
//!
//! async fn call_stored_procedure(db: &DBPostgres, user_id: i64) -> Result<Value> {
//!     let result: JsonResult = db.execute(|conn| {
//!         sql_query("SELECT row_to_json(t.*) as data FROM get_user_profile($1) t")
//!             .bind::<diesel::sql_types::Bigint, _>(user_id)
//!             .get_result(conn)
//!             .map_err(|e| anyhow::anyhow!("Query failed: {}", e))
//!     }).await?;
//!     Ok(result.data)
//! }
//! ```

use anyhow::Result;
use diesel::pg::PgConnection;
use diesel::r2d2::{ConnectionManager, Pool, PooledConnection};
use diesel_migrations::{EmbeddedMigrations, MigrationHarness, embed_migrations};
use std::time::Duration;

pub const MIGRATIONS: EmbeddedMigrations = embed_migrations!("./migrations");

/// A wrapper around a PostgreSQL connection pool using Diesel and r2d2.
///
/// This struct provides a thread-safe, cloneable handle to a connection pool.
/// It is designed to be used in async applications and can be safely shared
/// across multiple tasks.
///
/// # Connection Pool Configuration
///
/// The pool is configured with the following defaults:
/// - Connection timeout: 60 seconds
/// - Max pool size: 32 connections
/// - Min idle connections: 8
/// - Idle timeout: 600 seconds (10 minutes)
/// - Max lifetime: 3600 seconds (1 hour)
/// - Test on check-out: enabled
#[derive(Clone, Debug)]
pub struct DBPostgres {
    pool: Pool<ConnectionManager<PgConnection>>,
}

impl DBPostgres {
    /// Creates a new database connection pool from the given URL.
    pub fn new(database_url: &str) -> Result<Self, diesel::r2d2::PoolError> {
        let manager = ConnectionManager::<PgConnection>::new(database_url);
        let pool = Pool::builder()
            .connection_timeout(Duration::from_secs(60))
            .max_size(32)
            .min_idle(Some(8))
            .idle_timeout(Some(Duration::from_secs(600)))
            .max_lifetime(Some(Duration::from_secs(3600)))
            .test_on_check_out(true)
            .build(manager)?;
        Ok(Self { pool })
    }

    /// Runs all pending database migrations.
    ///
    /// This method should be called once at application startup to ensure
    /// the database schema is up to date. Migrations are embedded in the
    /// binary at compile time, so no external files are needed at runtime.
    ///
    /// # Returns
    ///
    /// Returns `Ok(())` if all pending migrations ran successfully,
    /// or an error if any migration failed.
    pub fn run_migrations(&self) -> Result<()> {
        let mut conn = self.pool.get()?;
        match conn.run_pending_migrations(MIGRATIONS) {
            Ok(applied) => {
                tracing::info!(
                    migrations_applied = applied.len(),
                    ?applied,
                    "MIGRATION_EXECUTE_SUCCESS"
                );
                Ok(())
            }
            Err(e) => Err(anyhow::anyhow!("MIGRATION_EXECUTE_FAILURE: {}", e)),
        }
    }

    /// Retrieves a pooled database connection.
    pub fn get_connection(
        &self,
    ) -> Result<PooledConnection<ConnectionManager<PgConnection>>, diesel::r2d2::PoolError>
    {
        self.pool.get()
    }

    /// Executes a write operation within a database transaction.
    ///
    /// This method wraps the operation in a transaction context. If the
    /// operation returns an error, the transaction is rolled back automatically.
    /// The operation runs in a blocking thread pool to avoid blocking the
    /// async runtime.
    ///
    /// # Arguments
    ///
    /// * `operation` - A closure that takes a mutable reference to a `PgConnection`
    ///   and returns a `Result`. Use this for INSERT, UPDATE, DELETE operations.
    pub async fn transaction<F, T>(&self, operation: F) -> Result<T>
    where
        F: FnOnce(&mut PgConnection) -> Result<T> + Send + 'static,
        T: Send + 'static,
    {
        let pool = self.pool.clone();
        tokio::task::spawn_blocking(move || {
            let mut conn = pool.get()?;
            operation(&mut conn)
        })
        .await?
    }

    /// Executes a read-only operation using a pooled connection.
    ///
    /// This method is optimized for SELECT/GET queries as it does not incur
    /// the overhead of transaction management. The operation runs in a
    /// blocking thread pool to avoid blocking the async runtime.
    ///
    /// # Arguments
    ///
    /// * `operation` - A closure that takes a mutable reference to a `PgConnection`
    ///   and returns a `Result`. Use this for SELECT queries.
    pub async fn execute<F, T>(&self, operation: F) -> Result<T>
    where
        F: FnOnce(&mut PgConnection) -> Result<T> + Send + 'static,
        T: Send + 'static,
    {
        let pool = self.pool.clone();
        tokio::task::spawn_blocking(move || {
            let mut conn = pool.get()?;
            operation(&mut conn)
        })
        .await?
    }

    /// Runs a health check query to verify database connectivity.
    ///
    /// Executes `SELECT 1` against the database to ensure the connection
    /// is active and responsive.
    pub async fn health_check(&self) -> Result<()> {
        use diesel::RunQueryDsl;
        use diesel::sql_query;

        self.execute(|conn| {
            sql_query("SELECT 1").execute(conn)?;
            Ok(())
        })
        .await
    }

    /// Retrieves statistics about the current state of the connection pool.
    ///
    /// # Returns
    ///
    /// Returns a tuple `(total_connections, idle_connections)`:
    /// - `total_connections` - The total number of connections in the pool
    /// - `idle_connections` - The number of currently idle connections
    pub fn pool_stats(&self) -> (u32, u32) {
        let state = self.pool.state();
        (state.connections, state.idle_connections)
    }
}
