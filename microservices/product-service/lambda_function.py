import json
import boto3
from decimal import Decimal

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("products")


# Generate JSON response
def response(status, data):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(
            data,
            default=lambda obj: float(obj)
            if isinstance(obj, Decimal) else str(obj)
        )
    }


def lambda_handler(event, context):

    method = event.get("httpMethod")
    path_params = event.get("pathParameters") or {}
    product_id = path_params.get("id")

    try:

        # GET - Retrieve all products
        if method == "GET" and not product_id:

            result = table.scan()

            return response(200, result["Items"])


        # GET - Retrieve a specific product
        elif method == "GET" and product_id:

            result = table.get_item(
                Key={"product_id": product_id}
            )

            if "Item" not in result:
                return response(404, {
                    "message": "Product not found"
                })

            return response(200, result["Item"])


        # POST - Create a product
        elif method == "POST":

            body = json.loads(
                event["body"], parse_float=Decimal
            )

            table.put_item(
                Item=body,
                ConditionExpression="attribute_not_exists(product_id)"
            )

            return response(201, {
                "message": "Product created successfully"
            })


        # PUT - Update a product
        elif method == "PUT" and product_id:

            body = json.loads(
                event["body"], parse_float=Decimal
            )

            body["product_id"] = product_id

            table.put_item(
                Item=body,
                ConditionExpression="attribute_exists(product_id)"
            )

            return response(200, {
                "message": "Product updated successfully"
            })


        # DELETE - Delete a product
        elif method == "DELETE" and product_id:

            table.delete_item(
                Key={"product_id": product_id}
            )

            return response(200, {
                "message": "Product deleted successfully"
            })


        else:
            return response(400, {
                "message": "Invalid request"
            })

    except Exception as e:

        print(str(e))

        return response(500, {
            "message": "Operation failed"
        })