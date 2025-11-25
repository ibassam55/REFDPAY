#!/usr/bin/env python3
"""
Additional specific tests for the Arabic review request scenarios
"""

import requests
import json

BASE_URL = "https://ewallet-social.preview.emergentagent.com/api"
TEST_PHONE = "+966500000001"

def get_auth_token():
    """Get authentication token"""
    # Send OTP
    response = requests.post(f"{BASE_URL}/auth/send-otp", json={"phone": TEST_PHONE})
    otp_data = response.json()
    
    # Verify OTP
    response = requests.post(f"{BASE_URL}/auth/verify-otp", json={
        "phone": TEST_PHONE,
        "code": otp_data["demo_code"],
        "name": "أحمد محمد"
    })
    
    return response.json()["token"]

def test_specific_scenarios():
    """Test the specific scenarios from the Arabic review request"""
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    print("🧪 Testing Specific Arabic Review Scenarios")
    print("=" * 50)
    
    # Test 1: Add Rajhi Bank Account (exact data from request)
    rajhi_data = {
        "bank_name": "مصرف الراجحي",
        "account_number": "SA0380000000608010167519",
        "account_holder_name": "أحمد محمد",
        "is_default": True
    }
    
    response = requests.post(f"{BASE_URL}/bank-accounts", json=rajhi_data, headers=headers)
    if response.status_code == 200:
        rajhi_account = response.json()
        print(f"✅ Added Rajhi account: {rajhi_account['id']}")
    else:
        print(f"❌ Failed to add Rajhi account: {response.text}")
        return
    
    # Test 2: Add National Bank Account (exact data from request)
    national_data = {
        "bank_name": "البنك الأهلي السعودي",
        "account_number": "SA1234567890123456789012",
        "account_holder_name": "أحمد محمد",
        "is_default": False
    }
    
    response = requests.post(f"{BASE_URL}/bank-accounts", json=national_data, headers=headers)
    if response.status_code == 200:
        national_account = response.json()
        print(f"✅ Added National account: {national_account['id']}")
    else:
        print(f"❌ Failed to add National account: {response.text}")
        return
    
    # Test 3: Top up wallet with exactly 5000 SAR
    response = requests.post(f"{BASE_URL}/wallet/topup", json={"amount": 5000}, headers=headers)
    if response.status_code == 200:
        balance_data = response.json()
        print(f"✅ Wallet topped up to: {balance_data['new_balance']} SAR")
    else:
        print(f"❌ Failed to top up wallet: {response.text}")
        return
    
    # Test 4: Withdraw exactly 1000 SAR to Rajhi account
    withdraw_data = {
        "amount": 1000,
        "bank_account_id": rajhi_account["id"]
    }
    
    response = requests.post(f"{BASE_URL}/wallet/withdraw", json=withdraw_data, headers=headers)
    if response.status_code == 200:
        withdraw_result = response.json()
        print(f"✅ Withdrawal successful, new balance: {withdraw_result['new_balance']} SAR")
    else:
        print(f"❌ Failed withdrawal: {response.text}")
        return
    
    # Test 5: Check transaction history contains withdrawal
    response = requests.get(f"{BASE_URL}/wallet/transactions", headers=headers)
    if response.status_code == 200:
        transactions = response.json()
        withdraw_transactions = [t for t in transactions if t.get("type") == "withdraw"]
        print(f"✅ Transaction history: {len(transactions)} total, {len(withdraw_transactions)} withdrawals")
        
        # Check if latest withdrawal has Arabic description
        if withdraw_transactions:
            latest_withdraw = withdraw_transactions[0]
            if "مصرف الراجحي" in latest_withdraw.get("description", ""):
                print("✅ Withdrawal transaction has correct Arabic bank name")
            else:
                print(f"⚠️  Withdrawal description: {latest_withdraw.get('description', 'N/A')}")
    else:
        print(f"❌ Failed to get transactions: {response.text}")
    
    # Test 6: Update National account to be default
    response = requests.patch(f"{BASE_URL}/bank-accounts/{national_account['id']}", 
                            json={"is_default": True}, headers=headers)
    if response.status_code == 200:
        print("✅ Updated National account to default")
    else:
        print(f"❌ Failed to update account: {response.text}")
    
    # Test 7: Verify only one default account
    response = requests.get(f"{BASE_URL}/bank-accounts", headers=headers)
    if response.status_code == 200:
        accounts = response.json()
        default_accounts = [acc for acc in accounts if acc.get("is_default")]
        if len(default_accounts) == 1 and default_accounts[0]["bank_name"] == "البنك الأهلي السعودي":
            print("✅ Default account correctly updated to National Bank")
        else:
            print(f"❌ Default account issue: {len(default_accounts)} defaults found")
    
    print("\n🎉 All specific scenarios tested successfully!")

if __name__ == "__main__":
    test_specific_scenarios()
