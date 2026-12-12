"""Static configuration regression checks; not a substitute for plan policy."""
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).parent

class InfrastructurePolicy(unittest.TestCase):
    def test_workload_limits(self):
        text = (ROOT / "workload/main.tf").read_text()
        for pattern in [r'min_instance_count\s*=\s*0\b', r'max_instance_count\s*=\s*2\b', r'cpu_idle\s*=\s*true', r'ingress\s*=\s*"INGRESS_TRAFFIC_INTERNAL_ONLY"', r'deletion_protection\s*=\s*true']:
            self.assertRegex(text, pattern)

    def test_budget_validation(self):
        text = (ROOT / "variables.tf").read_text()
        self.assertIn("var.budget_usd <= 20", text)
        self.assertRegex(text, r'default\s*=\s*10\b')

    def test_private_storage(self):
        for path in ["main.tf", "state-bootstrap/main.tf"]:
            text = (ROOT / path).read_text()
            self.assertRegex(text, r'public_access_prevention\s*=\s*"enforced"')
            self.assertRegex(text, r'force_destroy\s*=\s*false')

    def test_no_broad_iam_or_keys(self):
        for path in ROOT.rglob("*.tf"):
            text = path.read_text()
            self.assertNotRegex(text, r'roles/(owner|editor)\b|resource\s+"google_service_account_key"')
