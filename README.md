# TIME STACK

### Configuring Local Stack
1. `docker exec -it localstack bash`
2. create your bucket with `awslocal s3api create-bucket --bucket <BUCKET_NAME>`
3. create user with `awslocal iam create-user --username <USER_NAME>`
4. create access key with `awslocal iam create-access-key --username <USER_NAME>`
5. example

`{
"User": {
"Path": "/",
"UserName": "admin",
"UserId": "y3g9prwjkj510p0dw7p7",
"Arn": "arn:aws:iam::000000000000:user/admin",
"CreateDate": "2025-04-28T08:26:38.121000Z"
}
}`

`{
"AccessKey": {
"UserName": "admin",
"AccessKeyId": "LKIAQAAAAAAADD5LXJZY",
"Status": "Active",
"SecretAccessKey": "0h+QMLcqlFZkTaHR8sMsGKIGx0G0m4aRj7vRopxb",
"CreateDate": "2025-04-28T08:28:09Z"
}
}`
