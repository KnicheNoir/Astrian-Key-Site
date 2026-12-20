"""Local synthetic membership journal; not a customer or payment service."""
import json
import re
import sqlite3


class Journal:
    def __init__(self, path):
        self.db = sqlite3.connect(path, isolation_level=None, timeout=10)
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.execute("""CREATE TABLE IF NOT EXISTS event_log(
            account TEXT NOT NULL, sequence INTEGER NOT NULL,
            event_id TEXT NOT NULL, payload TEXT NOT NULL,
            PRIMARY KEY(account, sequence), UNIQUE(account,event_id))""")

    @staticmethod
    def _account(account):
        if not isinstance(account, str) or not re.fullmatch(r"synthetic:[a-zA-Z0-9_-]{1,80}", account):
            raise ValueError("Synthetic account required")

    def read(self, account):
        self._account(account)
        return [json.loads(row[0]) for row in self.db.execute(
            "SELECT payload FROM event_log WHERE account=? ORDER BY sequence", (account,))]

    def append(self, account, event, expected_revision, validate):
        self._account(account)
        if not isinstance(event, dict) or not isinstance(event.get("id"), str) or not re.fullmatch(r"[a-zA-Z0-9:_-]{1,100}", event["id"]):
            raise ValueError("Invalid event identity")
        if type(expected_revision) is not int or expected_revision < 0 or not callable(validate):
            raise ValueError("Revision and validator required")
        payload = json.dumps(event, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
        self.db.execute("BEGIN IMMEDIATE")
        try:
            prior = self.db.execute("SELECT payload,sequence FROM event_log WHERE account=? AND event_id=?", (account,event["id"])).fetchone()
            if prior:
                if prior[0] != payload:
                    raise ValueError("Conflicting event identity")
                self.db.commit()
                return {"revision": prior[1], "reused": True}
            history = self.read(account)
            if len(history) != expected_revision:
                raise ValueError("Stale revision")
            # The supplied domain validator must reject invalid history by raising.
            validate(history + [json.loads(payload)])
            revision = len(history) + 1
            self.db.execute("INSERT INTO event_log VALUES(?,?,?,?)", (account,revision,event["id"],payload))
            self.db.commit()
            return {"revision": revision, "reused": False}
        except BaseException:
            self.db.rollback()
            raise

    def close(self):
        self.db.close()
