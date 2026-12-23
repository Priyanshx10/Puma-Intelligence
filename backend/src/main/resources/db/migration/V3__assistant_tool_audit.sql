CREATE TABLE assistant_tool_runs (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
    tool_name VARCHAR(60) NOT NULL,
    arguments JSONB NOT NULL,
    result_summary JSONB NOT NULL,
    success BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_assistant_tool_runs_created ON assistant_tool_runs(created_at DESC);
