import unittest
from unittest.mock import patch
import bootstrap


PROJECT_ID = "opensusty"
BILLING_ACCOUNT = "ABCDEF-ABCDEF-ABCDEF"


def valid_reads(*, project=None, billing=None, owner=True):
    return [
        [{"name": "billingAccounts/" + BILLING_ACCOUNT, "open": True}],
        project or {
            "projectId": PROJECT_ID,
            "name": "An owner-selected display name",
            "lifecycleState": "ACTIVE",
        },
        [{"account": "owner@example.com", "status": "ACTIVE"}],
        {"bindings": [{
            "role": "roles/owner",
            "members": ["user:owner@example.com"] if owner else [],
        }]},
        billing or {
            "billingAccountName": "billingAccounts/" + BILLING_ACCOUNT,
            "billingEnabled": True,
        },
    ]


class BootstrapTest(unittest.TestCase):
    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_existing_project_with_different_display_name_passes_read_only_preflight(self, run, read):
        read.side_effect = valid_reads()
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT
        ]):
            bootstrap.main()
        run.assert_not_called()
        self.assertEqual(read.call_count, 5)

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_mismatched_billing_rejected_during_preflight(self, run, read):
        read.side_effect = valid_reads(billing={
            "billingAccountName": "billingAccounts/111111-222222-333333",
            "billingEnabled": True,
        })
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT
        ]):
            with self.assertRaisesRegex(RuntimeError, "selected billing account"):
                bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_inactive_project_rejected(self, run, read):
        read.side_effect = valid_reads(project={
            "projectId": PROJECT_ID,
            "name": "Owner-selected name",
            "lifecycleState": "DELETE_REQUESTED",
        })
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT
        ]):
            with self.assertRaisesRegex(RuntimeError, "not ACTIVE"):
                bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_different_project_id_rejected(self, run, read):
        read.side_effect = valid_reads(project={
            "projectId": "opensusty-eval",
            "name": "Owner-selected name",
            "lifecycleState": "ACTIVE",
        })
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT
        ]):
            with self.assertRaisesRegex(RuntimeError, "different project ID"):
                bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_non_owner_rejected(self, run, read):
        read.side_effect = valid_reads(owner=False)
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT
        ]):
            with self.assertRaisesRegex(RuntimeError, "direct owner"):
                bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_execution_requires_confirmation(self, run, read):
        read.side_effect = valid_reads()
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT,
            "--execute",
        ]), patch("builtins.input", return_value="no"):
            with self.assertRaisesRegex(RuntimeError, "Approval not supplied"):
                bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_confirmed_execution_only_enables_apis(self, run, read):
        read.side_effect = valid_reads()
        with patch("sys.argv", [
            "bootstrap.py", "--project", PROJECT_ID, "--billing-account", BILLING_ACCOUNT,
            "--execute",
        ]), patch("builtins.input", return_value=PROJECT_ID):
            bootstrap.main()
        run.assert_called_once_with(
            "services", "enable", *bootstrap.APIS, "--project=" + PROJECT_ID
        )


if __name__ == "__main__":
    unittest.main()
