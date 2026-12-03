import json
import boto3
from decimal import Decimal
from pathlib import Path

# Connect to DynamoDB
dynamodb = boto3.resource(
    "dynamodb",
    region_name="us-east-1"
)

table = dynamodb.Table("products")

# Locate products.json
file_path = Path(__file__).parent / "products.json"

# Read product data
with open(file_path, "r", encoding="utf-8") as file:
    products = json.load(file, parse_float=Decimal)

# Upload products to DynamoDB
with table.batch_writer() as batch:

    for product in products:

        batch.put_item(Item=product)

        print(
            f"Queued: {product['product_id']} - {product['name']}"
        )

print(f"\nSuccessfully uploaded {len(products)} products.")