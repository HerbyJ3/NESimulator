# Hosting the demo on AWS

Run from the repo root. The first deploy takes several minutes while CloudFront sets up.

```sh
aws cloudformation deploy --stack-name link-light --template-file aws/template.yaml --capabilities CAPABILITY_IAM
out() { aws cloudformation describe-stacks --stack-name link-light --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text; }
aws s3 cp index.html "s3://$(out Bucket)/index.html" --content-type text/html --cache-control no-cache
out Url
```

To update the game, run the `aws s3 cp` line again.

Read the answers:

```sh
aws dynamodb scan --table-name "$(out Table)" --output json > feedback.json
```

To take the site down, empty the bucket and delete the stack. The feedback table is kept on purpose; delete it yourself when you are done with it.
