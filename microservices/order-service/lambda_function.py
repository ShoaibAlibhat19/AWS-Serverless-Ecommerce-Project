import json
import boto3
import uuid
from decimal import Decimal
from boto3.dynamodb.conditions import Key
from datetime import datetime, timezone

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("orders")

eventbridge = boto3.client("events")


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

    # Process SQS messages
    if "Records" in event:

        for record in event["Records"]:

            message = json.loads(record["body"])
            order = message["detail"]

            table.update_item(
                Key={
                    "user_id": order["user_id"],
                    "order_id": order["order_id"]
                },
                UpdateExpression="SET order_status = :status",
                ConditionExpression="attribute_exists(order_id)",
                ExpressionAttributeValues={
                    ":status": "CONFIRMED"
                }
            )

            print("Order processed:", order["order_id"])

        return {"message": "Order processed successfully"}


    # Handle API Gateway requests
    method = event.get("httpMethod")
    path_params = event.get("pathParameters") or {}

    order_id = path_params.get("id")

    # Extract authenticated user ID from Cognito
    claims = event.get("requestContext", {}).get(
        "authorizer", {}
    ).get("claims") or {}

    user_id = claims.get("sub")

    if method in ["GET", "POST"] and not user_id:
        return response(401, {
            "message": "Unauthorized"
        })

    try:

        # GET - Retrieve all orders
        if method == "GET" and not order_id:

            result = table.query(
                KeyConditionExpression=Key("user_id").eq(user_id)
            )

            return response(200, result["Items"])


        # GET - Retrieve specific order
        elif method == "GET" and order_id:

            result = table.get_item(
                Key={
                    "user_id": user_id,
                    "order_id": order_id
                }
            )

            if "Item" not in result:
                return response(404, {
                    "message": "Order not found"
                })

            return response(200, result["Item"])


        # POST - Create an order
        elif method == "POST":

            body = json.loads(
                event["body"], parse_float=Decimal
            )

            order_id = str(uuid.uuid4())

            order = {
                "user_id": user_id,
                "order_id": order_id,
                "items": body["items"],
                "total_amount": body["total_amount"],
                "order_status": "PENDING",
                "payment_status": "PENDING",
                "created_at": datetime.now(timezone.utc).isoformat()
            }

            table.put_item(Item=order)

            # Publish event to EventBridge
            result = eventbridge.put_events(
                Entries=[
                    {
                        "Source": "ecommerce.orders",
                        "DetailType": "OrderPlaced",
                        "Detail": json.dumps({
                            "user_id": user_id,
                            "order_id": order_id
                        }),
                        "EventBusName": "ecommerce-event-bus"
                    }
                ]
            )

            if result["FailedEntryCount"] > 0:
                raise Exception("Event publishing failed")

            return response(202, {
                "message": "Order accepted for processing",
                "order_id": order_id
            })


        # PUT - Administrative order status update
        elif method == "PUT" and order_id:

            body = json.loads(event["body"])

            allowed_statuses = [
                "PENDING",
                "PROCESSING",
                "CONFIRMED",
                "FAILED",
                "CANCELLED"
            ]

            if body["order_status"] not in allowed_statuses:
                return response(400, {
                    "message": "Invalid order status"
                })

            table.update_item(
                Key={
                    "user_id": body["user_id"],
                    "order_id": order_id
                },
                UpdateExpression="SET order_status = :status",
                ConditionExpression="attribute_exists(order_id)",
                ExpressionAttributeValues={
                    ":status": body["order_status"]
                }
            )

            return response(200, {
                "message": "Order status updated"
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