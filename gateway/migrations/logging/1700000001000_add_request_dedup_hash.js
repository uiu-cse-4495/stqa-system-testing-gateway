/**
 * Persist a stable fingerprint for distinguishing retries from unique requests.
 */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    ALTER TABLE request_logs
      ADD COLUMN IF NOT EXISTS dedup_hash text GENERATED ALWAYS AS (
        md5(
          length(method)::text || ':' || method ||
          length(path)::text || ':' || path ||
          CASE
            WHEN query_string IS NULL THEN '-1:'
            ELSE length(query_string)::text || ':' || query_string
          END ||
          CASE
            WHEN request_body IS NULL THEN '-1:'
            ELSE length(btrim(request_body))::text || ':' || btrim(request_body)
          END ||
          CASE
            WHEN student_id IS NULL THEN '-1:'
            ELSE length(student_id)::text || ':' || student_id
          END
        )
      ) STORED
  `);
};

exports.down = (pgm) => {
  pgm.dropColumn('request_logs', 'dedup_hash');
};
