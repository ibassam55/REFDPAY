#!/usr/bin/env python3
"""
Comprehensive Backend Testing for Wallet Withdrawal and Bank Account Management
Testing the Arabic review request scenarios
"""

import requests
import json
import sys
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://ewallet-social.preview.emergentagent.com/api"
TEST_PHONE = "+966500000001"
OTP_CODE = "123456"
TEST_USER_NAME = "أحمد محمد"

class BackendTester:
    def __init__(self):
        self.token = None
        self.user_id = None
        self.test_results = []
        self.bank_accounts = []
        
    def log_result(self, test_name: str, success: bool, message: str, details: Any = None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details and not success:
            print(f"   Details: {details}")
        
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "details": details
        })
    
    def make_request(self, method: str, endpoint: str, data: Dict = None, headers: Dict = None) -> tuple:
        """Make HTTP request and return (success, response_data, status_code)"""
        url = f"{BASE_URL}{endpoint}"
        
        default_headers = {"Content-Type": "application/json"}
        if self.token:
            default_headers["Authorization"] = f"Bearer {self.token}"
        
        if headers:
            default_headers.update(headers)
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=default_headers, timeout=30)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, headers=default_headers, timeout=30)
            elif method.upper() == "PATCH":
                response = requests.patch(url, json=data, headers=default_headers, timeout=30)
            elif method.upper() == "DELETE":
                response = requests.delete(url, headers=default_headers, timeout=30)
            else:
                return False, f"Unsupported method: {method}", 400
            
            try:
                response_data = response.json()
            except:
                response_data = response.text
            
            return response.status_code < 400, response_data, response.status_code
            
        except requests.exceptions.RequestException as e:
            return False, str(e), 0
    
    def authenticate(self) -> bool:
        """Authenticate user and get token"""
        print("\n🔐 Authentication Process")
        
        # Step 1: Send OTP
        success, data, status = self.make_request("POST", "/auth/send-otp", {
            "phone": TEST_PHONE
        })
        
        if not success:
            self.log_result("Send OTP", False, f"Failed to send OTP: {data}")
            return False
        
        # Get the actual OTP code from response
        if "demo_code" not in data:
            self.log_result("Send OTP", False, "No demo_code in OTP response")
            return False
        
        actual_otp = data["demo_code"]
        self.log_result("Send OTP", True, f"OTP sent successfully, code: {actual_otp}")
        
        # Step 2: Verify OTP
        success, data, status = self.make_request("POST", "/auth/verify-otp", {
            "phone": TEST_PHONE,
            "code": actual_otp,
            "name": TEST_USER_NAME
        })
        
        if not success:
            self.log_result("Verify OTP", False, f"Failed to verify OTP: {data}")
            return False
        
        if "token" not in data:
            self.log_result("Verify OTP", False, "No token in response")
            return False
        
        self.token = data["token"]
        self.user_id = data["user"]["id"]
        self.log_result("Verify OTP", True, f"Authentication successful, user_id: {self.user_id}")
        
        return True
    
    def test_bank_account_management(self):
        """Test all bank account CRUD operations"""
        print("\n🏦 Bank Account Management Tests")
        
        # Test 1: Add first bank account (Rajhi Bank)
        bank_data_1 = {
            "bank_name": "مصرف الراجحي",
            "account_number": "SA0380000000608010167519",
            "account_holder_name": "أحمد محمد",
            "is_default": True
        }
        
        success, data, status = self.make_request("POST", "/bank-accounts", bank_data_1)
        
        if success and "id" in data:
            self.bank_accounts.append(data)
            self.log_result("Add Bank Account 1", True, f"Added Rajhi bank account: {data['id']}")
        else:
            self.log_result("Add Bank Account 1", False, f"Failed to add bank account: {data}")
            return False
        
        # Test 2: Add second bank account (National Bank)
        bank_data_2 = {
            "bank_name": "البنك الأهلي السعودي",
            "account_number": "SA1234567890123456789012",
            "account_holder_name": "أحمد محمد",
            "is_default": False
        }
        
        success, data, status = self.make_request("POST", "/bank-accounts", bank_data_2)
        
        if success and "id" in data:
            self.bank_accounts.append(data)
            self.log_result("Add Bank Account 2", True, f"Added National bank account: {data['id']}")
        else:
            self.log_result("Add Bank Account 2", False, f"Failed to add second bank account: {data}")
        
        # Test 3: Get all bank accounts
        success, data, status = self.make_request("GET", "/bank-accounts")
        
        if success and isinstance(data, list) and len(data) >= 2:
            self.log_result("Get Bank Accounts", True, f"Retrieved {len(data)} bank accounts")
            
            # Verify default account
            default_accounts = [acc for acc in data if acc.get("is_default")]
            if len(default_accounts) == 1:
                self.log_result("Default Account Check", True, "Exactly one default account found")
            else:
                self.log_result("Default Account Check", False, f"Expected 1 default account, found {len(default_accounts)}")
        else:
            self.log_result("Get Bank Accounts", False, f"Failed to get bank accounts: {data}")
        
        # Test 4: Update second account to be default
        if len(self.bank_accounts) >= 2:
            account_id = self.bank_accounts[1]["id"]
            success, data, status = self.make_request("PATCH", f"/bank-accounts/{account_id}", {
                "is_default": True
            })
            
            if success:
                self.log_result("Update Bank Account", True, f"Updated account {account_id} to default")
                
                # Verify only one default account exists
                success, accounts, status = self.make_request("GET", "/bank-accounts")
                if success:
                    default_accounts = [acc for acc in accounts if acc.get("is_default")]
                    if len(default_accounts) == 1 and default_accounts[0]["id"] == account_id:
                        self.log_result("Default Account Update", True, "Default account updated correctly")
                    else:
                        self.log_result("Default Account Update", False, f"Default account not updated correctly")
            else:
                self.log_result("Update Bank Account", False, f"Failed to update bank account: {data}")
        
        # Test 5: Delete first bank account
        if len(self.bank_accounts) >= 1:
            account_id = self.bank_accounts[0]["id"]
            success, data, status = self.make_request("DELETE", f"/bank-accounts/{account_id}")
            
            if success:
                self.log_result("Delete Bank Account", True, f"Deleted account {account_id}")
                # Remove from our list
                self.bank_accounts = [acc for acc in self.bank_accounts if acc["id"] != account_id]
            else:
                self.log_result("Delete Bank Account", False, f"Failed to delete bank account: {data}")
        
        return len(self.bank_accounts) > 0
    
    def test_wallet_operations(self):
        """Test wallet top-up and withdrawal operations"""
        print("\n💰 Wallet Operations Tests")
        
        # Test 1: Top up wallet with 5000 SAR
        success, data, status = self.make_request("POST", "/wallet/topup", {
            "amount": 5000
        })
        
        if success and "new_balance" in data:
            current_balance = data["new_balance"]
            self.log_result("Wallet Top-up", True, f"Wallet topped up, new balance: {current_balance} SAR")
        else:
            self.log_result("Wallet Top-up", False, f"Failed to top up wallet: {data}")
            return False
        
        # Test 2: Try withdrawal without bank account (should fail if no accounts)
        if not self.bank_accounts:
            success, data, status = self.make_request("POST", "/wallet/withdraw", {
                "amount": 1000,
                "bank_account_id": "non-existent-id"
            })
            
            if not success:
                self.log_result("Withdraw Without Account", True, "Correctly failed withdrawal without valid bank account")
            else:
                self.log_result("Withdraw Without Account", False, "Should have failed withdrawal without valid bank account")
        
        # Test 3: Valid withdrawal (if we have bank accounts)
        if self.bank_accounts:
            bank_account_id = self.bank_accounts[0]["id"]
            success, data, status = self.make_request("POST", "/wallet/withdraw", {
                "amount": 1000,
                "bank_account_id": bank_account_id
            })
            
            if success and "new_balance" in data:
                new_balance = data["new_balance"]
                self.log_result("Valid Withdrawal", True, f"Withdrawal successful, new balance: {new_balance} SAR")
                current_balance = new_balance
            else:
                self.log_result("Valid Withdrawal", False, f"Failed valid withdrawal: {data}")
        
        # Test 4: Try to withdraw more than balance
        if self.bank_accounts:
            bank_account_id = self.bank_accounts[0]["id"]
            success, data, status = self.make_request("POST", "/wallet/withdraw", {
                "amount": 10000,  # More than current balance
                "bank_account_id": bank_account_id
            })
            
            if not success and "insufficient" in str(data).lower():
                self.log_result("Withdraw Excess Amount", True, "Correctly failed withdrawal of excess amount")
            else:
                self.log_result("Withdraw Excess Amount", False, f"Should have failed excess withdrawal: {data}")
        
        # Test 5: Check balance
        success, data, status = self.make_request("GET", "/wallet/balance")
        
        if success and "balance" in data:
            balance = data["balance"]
            self.log_result("Check Balance", True, f"Current balance: {balance} SAR")
        else:
            self.log_result("Check Balance", False, f"Failed to get balance: {data}")
        
        # Test 6: Check transaction history
        success, data, status = self.make_request("GET", "/wallet/transactions")
        
        if success and isinstance(data, list):
            withdraw_transactions = [t for t in data if t.get("type") == "withdraw"]
            self.log_result("Transaction History", True, f"Found {len(data)} transactions, {len(withdraw_transactions)} withdrawals")
        else:
            self.log_result("Transaction History", False, f"Failed to get transactions: {data}")
    
    def test_edge_cases(self):
        """Test edge cases and error conditions"""
        print("\n⚠️  Edge Cases Tests")
        
        # Test 1: Add bank account with incomplete data
        success, data, status = self.make_request("POST", "/bank-accounts", {
            "bank_name": "Test Bank"
            # Missing required fields
        })
        
        if not success:
            self.log_result("Incomplete Bank Data", True, "Correctly rejected incomplete bank account data")
        else:
            self.log_result("Incomplete Bank Data", False, "Should have rejected incomplete data")
        
        # Test 2: Update non-existent bank account
        success, data, status = self.make_request("PATCH", "/bank-accounts/non-existent-id", {
            "bank_name": "Updated Bank"
        })
        
        if not success:
            self.log_result("Update Non-existent Account", True, "Correctly failed to update non-existent account")
        else:
            self.log_result("Update Non-existent Account", False, "Should have failed to update non-existent account")
        
        # Test 3: Delete non-existent bank account
        success, data, status = self.make_request("DELETE", "/bank-accounts/non-existent-id")
        
        if not success:
            self.log_result("Delete Non-existent Account", True, "Correctly failed to delete non-existent account")
        else:
            self.log_result("Delete Non-existent Account", False, "Should have failed to delete non-existent account")
        
        # Test 4: Withdraw with non-existent bank account
        success, data, status = self.make_request("POST", "/wallet/withdraw", {
            "amount": 100,
            "bank_account_id": "non-existent-id"
        })
        
        if not success:
            self.log_result("Withdraw Non-existent Account", True, "Correctly failed withdrawal with non-existent account")
        else:
            self.log_result("Withdraw Non-existent Account", False, "Should have failed withdrawal with non-existent account")
        
        # Test 5: Withdraw negative amount
        if self.bank_accounts:
            success, data, status = self.make_request("POST", "/wallet/withdraw", {
                "amount": -100,
                "bank_account_id": self.bank_accounts[0]["id"]
            })
            
            if not success:
                self.log_result("Withdraw Negative Amount", True, "Correctly rejected negative withdrawal amount")
            else:
                self.log_result("Withdraw Negative Amount", False, "Should have rejected negative amount")
        
        # Test 6: Withdraw zero amount
        if self.bank_accounts:
            success, data, status = self.make_request("POST", "/wallet/withdraw", {
                "amount": 0,
                "bank_account_id": self.bank_accounts[0]["id"]
            })
            
            if not success:
                self.log_result("Withdraw Zero Amount", True, "Correctly rejected zero withdrawal amount")
            else:
                self.log_result("Withdraw Zero Amount", False, "Should have rejected zero amount")
    
    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Comprehensive Backend Testing")
        print("=" * 60)
        
        # Authentication
        if not self.authenticate():
            print("\n❌ Authentication failed. Cannot proceed with tests.")
            return False
        
        # Bank Account Management
        bank_success = self.test_bank_account_management()
        
        # Wallet Operations
        self.test_wallet_operations()
        
        # Edge Cases
        self.test_edge_cases()
        
        # Summary
        self.print_summary()
        
        return True
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if r["success"]])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  • {result['test']}: {result['message']}")
        
        print("\n" + "=" * 60)

def main():
    """Main function"""
    tester = BackendTester()
    success = tester.run_all_tests()
    
    if not success:
        sys.exit(1)

if __name__ == "__main__":
    main()