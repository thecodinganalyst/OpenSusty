import unittest
from unittest.mock import patch
import bootstrap

class BootstrapTest(unittest.TestCase):
    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_preflight_no_writes(self, run, read):
        read.side_effect = [[{"name":"billingAccounts/ABCDEF-ABCDEF-ABCDEF","open":True}], []]
        with patch("sys.argv", ["bootstrap.py","--project","opensusty-eval","--billing-account","ABCDEF-ABCDEF-ABCDEF"]):
            bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_existing_unrelated_project_rejected(self, run, read):
        read.side_effect = [[{"name":"billingAccounts/ABCDEF-ABCDEF-ABCDEF","open":True}], [{"projectId":"opensusty-eval","name":"Other"}]]
        with patch("sys.argv", ["bootstrap.py","--project","opensusty-eval","--billing-account","ABCDEF-ABCDEF-ABCDEF"]):
            with self.assertRaises(RuntimeError):
                bootstrap.main()
        run.assert_not_called()

    @patch("bootstrap.read")
    @patch("bootstrap.run")
    def test_execution_requires_confirmation(self, run, read):
        read.side_effect = [[{"name":"billingAccounts/ABCDEF-ABCDEF-ABCDEF","open":True}], []]
        with patch("sys.argv", ["bootstrap.py","--project","opensusty-eval","--billing-account","ABCDEF-ABCDEF-ABCDEF","--execute"]), patch("builtins.input", return_value="no"):
            with self.assertRaises(RuntimeError):
                bootstrap.main()
        run.assert_not_called()

if __name__ == "__main__":
    unittest.main()
