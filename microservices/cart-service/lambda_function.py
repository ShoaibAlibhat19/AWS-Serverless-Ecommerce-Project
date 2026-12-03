import json
import boto3
from decimal import Decimal
from boto3.dynamodb.conditions import Key
from datetime import datetime, timezone

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("shopping_cart")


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
    query_params = event.get("queryStringParameters") or {}

    product_id = path_params.get("id")
    claims = event.get("requestContext", {}).get("authorizer", {}).get("claims") or {}
    user_id = claims.get("sub")

    if not user_id:
        return response(401, {"message": "Unauthorized"})

    try:

        # GET - Retrieve shopping cart
        if method == "GET":

            if not user_id:
                return response(400, {
                    "message": "user_id is required"
                })

            result = table.query(
                KeyConditionExpression=Key("user_id").eq(user_id)
            )

            return response(200, result["Items"])


        # POST - Add product to cart
        elif method == "POST":

            body = json.loads(event["body"])
            quantity = body.get("quantity", 1)

            if type(quantity) is not int or quantity < 1:
                return response(400, {
                    "message": "Invalid quantity"
                })

            table.update_item(
                Key={
                    "user_id": user_id,
                    "product_id": body["product_id"]
                },
                UpdateExpression="SET added_at = :date ADD quantity :qty",
                ExpressionAttributeValues={
                    ":qty": quantity,
                    ":date": datetime.now(timezone.utc).isoformat()
                }
            )

            return response(201, {
                "message": "Product added to cart"
            })


        # PUT - Update product quantity
        elif method == "PUT" and product_id:

            body = json.loads(event["body"])
            quantity = body["quantity"]

            if type(quantity) is not int or quantity < 1:
                return response(400, {
                    "message": "Invalid quantity"
                })

            table.update_item(
                Key={
                    "user_id": user_id,
                    "product_id": product_id
                },
                UpdateExpression="SET quantity = :qty",
                ConditionExpression="attribute_exists(user_id)",
                ExpressionAttributeValues={
                    ":qty": quantity
                }
            )

            return response(200, {
                "message": "Cart quantity updated"
            })


        # DELETE - Remove product from cart
        elif method == "DELETE" and product_id:

            if not user_id:
                return response(400, {
                    "message": "user_id is required"
                })

            table.delete_item(
                Key={
                    "user_id": user_id,
                    "product_id": product_id
                }
            )

            return response(200, {
                "message": "Product removed from cart"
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