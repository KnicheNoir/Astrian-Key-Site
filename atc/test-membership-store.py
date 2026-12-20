import importlib.util
import pathlib
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor

spec = importlib.util.spec_from_file_location("store", pathlib.Path(__file__).with_name("membership-store.py"))
store = importlib.util.module_from_spec(spec)
spec.loader.exec_module(store)


def validate(events):
    if any(e.get("type") != "fixture" for e in events):
        raise ValueError("Fixture validator rejects unknown type")


def event(id):
    return {"id": id, "type": "fixture"}


class JournalTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = pathlib.Path(self.tmp.name) / "journal.db"
        self.j = store.Journal(self.path)
        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(self.j.close)

    def test_reopen(self):
        self.j.append("synthetic:a", event("e1"), 0, validate)
        other = store.Journal(self.path)
        try:
            self.assertEqual(other.read("synthetic:a"), [event("e1")])
        finally:
            other.close()

    def test_idempotency(self):
        self.j.append("synthetic:a", event("e1"), 0, validate)
        self.assertEqual(self.j.append("synthetic:a", event("e1"), 0, validate), {"revision": 1, "reused": True})
        self.assertEqual(len(self.j.read("synthetic:a")), 1)

    def test_conflict(self):
        self.j.append("synthetic:a", event("e1"), 0, validate)
        with self.assertRaises(ValueError):
            self.j.append("synthetic:a", {**event("e1"), "extra": 1}, 1, validate)

    def test_stale(self):
        self.j.append("synthetic:a", event("e1"), 0, validate)
        with self.assertRaises(ValueError):
            self.j.append("synthetic:a", event("e2"), 0, validate)

    def test_rollback(self):
        with self.assertRaises(ValueError):
            self.j.append("synthetic:a", {"id":"e1","type":"bad"}, 0, validate)
        self.assertEqual(self.j.read("synthetic:a"), [])
        self.assertEqual(self.j.append("synthetic:a", event("e1"), 0, validate)["revision"], 1)

    def test_separate_accounts(self):
        self.j.append("synthetic:a", event("e1"), 0, validate)
        self.j.append("synthetic:b", event("e1"), 0, validate)
        self.assertEqual(self.j.read("synthetic:b"), [event("e1")])
        self.assertEqual(self.j.read("synthetic:c"), [])

    def test_synthetic_only(self):
        with self.assertRaises(ValueError):
            self.j.append("real-user", event("e1"), 0, validate)

    def test_concurrent_revision(self):
        def writer(id):
            j = store.Journal(self.path)
            try:
                j.append("synthetic:a", event(id), 0, validate)
                return True
            except ValueError:
                return False
            finally:
                j.close()
        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sorted(pool.map(writer, ["e1", "e2"])), [False, True])
        self.assertEqual(len(self.j.read("synthetic:a")), 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
