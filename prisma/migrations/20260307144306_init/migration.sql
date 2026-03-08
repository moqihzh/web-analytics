-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "avatar" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "websites" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "tracking_code" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "websites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "site_visitors" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "site_id" TEXT NOT NULL,
    "visitor_id" TEXT NOT NULL,
    "first_visit" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_visit" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total_visits" INTEGER NOT NULL DEFAULT 1,
    "total_pageviews" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "site_visitors_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "websites" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "page_view_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "site_id" TEXT NOT NULL,
    "visitor_id" TEXT,
    "session_id" TEXT,
    "url" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "title" TEXT,
    "referrer" TEXT,
    "referrer_domain" TEXT,
    "user_agent" TEXT,
    "ip_address" TEXT,
    "device_type" TEXT,
    "os" TEXT,
    "browser" TEXT,
    "browser_version" TEXT,
    "country" TEXT,
    "province" TEXT,
    "city" TEXT,
    "visit_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "duration" INTEGER,
    "is_bounce" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "page_view_logs_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "websites" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "page_view_logs_visitor_id_fkey" FOREIGN KEY ("visitor_id") REFERENCES "site_visitors" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "site_id" TEXT NOT NULL,
    "visitor_id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "start_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_time" DATETIME,
    "pageviews" INTEGER NOT NULL DEFAULT 0,
    "duration" INTEGER,
    "is_bounce" BOOLEAN NOT NULL DEFAULT true,
    "entry_page" TEXT,
    "exit_page" TEXT,
    "referrer" TEXT,
    "source" TEXT,
    "medium" TEXT,
    "campaign" TEXT,
    CONSTRAINT "sessions_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "websites" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "sessions_visitor_id_fkey" FOREIGN KEY ("visitor_id") REFERENCES "site_visitors" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "websites_tracking_code_key" ON "websites"("tracking_code");

-- CreateIndex
CREATE INDEX "websites_user_id_idx" ON "websites"("user_id");

-- CreateIndex
CREATE INDEX "websites_tracking_code_idx" ON "websites"("tracking_code");

-- CreateIndex
CREATE INDEX "site_visitors_site_id_idx" ON "site_visitors"("site_id");

-- CreateIndex
CREATE INDEX "site_visitors_visitor_id_idx" ON "site_visitors"("visitor_id");

-- CreateIndex
CREATE UNIQUE INDEX "site_visitors_site_id_visitor_id_key" ON "site_visitors"("site_id", "visitor_id");

-- CreateIndex
CREATE INDEX "page_view_logs_site_id_idx" ON "page_view_logs"("site_id");

-- CreateIndex
CREATE INDEX "page_view_logs_visitor_id_idx" ON "page_view_logs"("visitor_id");

-- CreateIndex
CREATE INDEX "page_view_logs_visit_time_idx" ON "page_view_logs"("visit_time");

-- CreateIndex
CREATE INDEX "page_view_logs_site_id_visit_time_idx" ON "page_view_logs"("site_id", "visit_time");

-- CreateIndex
CREATE INDEX "sessions_site_id_idx" ON "sessions"("site_id");

-- CreateIndex
CREATE INDEX "sessions_visitor_id_idx" ON "sessions"("visitor_id");

-- CreateIndex
CREATE INDEX "sessions_start_time_idx" ON "sessions"("start_time");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_site_id_session_id_key" ON "sessions"("site_id", "session_id");
