import requests
import sys
from datetime import datetime

class WarehouseAPITester:
    def __init__(self, base_url="https://turkce-dil-208.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_products = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_login_correct_password(self):
        """Test login with correct password"""
        return self.run_test(
            "Login with correct password",
            "POST",
            "auth/login",
            200,
            data={"password": "2936"}
        )

    def test_login_wrong_password(self):
        """Test login with wrong password"""
        return self.run_test(
            "Login with wrong password",
            "POST",
            "auth/login",
            401,
            data={"password": "wrong"}
        )

    def test_get_all_products(self):
        """Test getting all products"""
        return self.run_test("Get all products", "GET", "products", 200)

    def test_search_existing_product(self):
        """Test searching for existing product 2344"""
        return self.run_test(
            "Search existing product 2344",
            "GET",
            "products/search/2344",
            200
        )

    def test_search_nonexistent_product(self):
        """Test searching for non-existent product"""
        return self.run_test(
            "Search non-existent product",
            "GET",
            "products/search/9999",
            200
        )

    def test_create_product(self):
        """Test creating a new product"""
        test_product = {
            "product_code": "TEST123",
            "row": 5,
            "shelf": 3,
            "side": "left"
        }
        success, response = self.run_test(
            "Create new product",
            "POST",
            "products",
            200,
            data=test_product
        )
        if success and 'id' in response:
            self.created_products.append(response['id'])
            return True, response
        return False, {}

    def test_update_product(self, product_id):
        """Test updating a product"""
        update_data = {
            "row": 6,
            "shelf": 4,
            "side": "right"
        }
        return self.run_test(
            f"Update product {product_id}",
            "PUT",
            f"products/{product_id}",
            200,
            data=update_data
        )

    def test_delete_product(self, product_id):
        """Test deleting a product"""
        return self.run_test(
            f"Delete product {product_id}",
            "DELETE",
            f"products/{product_id}",
            200
        )

    def test_update_nonexistent_product(self):
        """Test updating non-existent product"""
        return self.run_test(
            "Update non-existent product",
            "PUT",
            "products/nonexistent-id",
            404,
            data={"row": 1}
        )

    def test_delete_nonexistent_product(self):
        """Test deleting non-existent product"""
        return self.run_test(
            "Delete non-existent product",
            "DELETE",
            "products/nonexistent-id",
            404
        )

def main():
    print("🏭 Starting Warehouse Management API Tests")
    print("=" * 50)
    
    tester = WarehouseAPITester()
    
    # Test basic endpoints
    tester.test_root_endpoint()
    
    # Test authentication
    tester.test_login_correct_password()
    tester.test_login_wrong_password()
    
    # Test product retrieval
    tester.test_get_all_products()
    tester.test_search_existing_product()
    tester.test_search_nonexistent_product()
    
    # Test product creation
    success, product_data = tester.test_create_product()
    
    if success and product_data.get('id'):
        product_id = product_data['id']
        
        # Test product update
        tester.test_update_product(product_id)
        
        # Test product deletion
        tester.test_delete_product(product_id)
    
    # Test error cases
    tester.test_update_nonexistent_product()
    tester.test_delete_nonexistent_product()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())