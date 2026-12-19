CREATE TABLE IF NOT EXISTS stories (
    id           BIGSERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    image_key    TEXT    NOT NULL,
    music_id     TEXT    DEFAULT NULL,
    music_title  TEXT    DEFAULT NULL,
    music_artist TEXT    DEFAULT NULL,
    music_cover  TEXT    DEFAULT NULL,
    music_start  DOUBLE PRECISION DEFAULT NULL,
    music_end    DOUBLE PRECISION DEFAULT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at   TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_stories_user_expires ON stories(user_id, expires_at DESC, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_stories_expires ON stories(expires_at);

CREATE TABLE IF NOT EXISTS story_views (
    story_id  BIGINT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    viewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (story_id, viewer_id)
);

CREATE INDEX IF NOT EXISTS idx_story_views_viewer ON story_views(viewer_id, story_id);
CREATE INDEX IF NOT EXISTS idx_story_views_story_time ON story_views(story_id, viewed_at DESC);

CREATE TABLE IF NOT EXISTS story_likes (
    story_id   BIGINT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (story_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_story_likes_story ON story_likes(story_id, created_at DESC);

ALTER TABLE notifications ADD COLUMN IF NOT EXISTS story_id BIGINT REFERENCES stories(id) ON DELETE CASCADE;

ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN ('like', 'comment', 'comment_like', 'comment_reply', 'follow', 'mention', 'story_like'));

CREATE INDEX IF NOT EXISTS idx_notifications_story ON notifications(story_id) WHERE story_id IS NOT NULL;
