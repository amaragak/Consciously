FROM public.ecr.aws/lambda/nodejs:18

# Install zip for packaging
RUN yum install -y zip

WORKDIR /app

COPY package.json tsconfig.json index.ts ./

# Install all dependencies including dev dependencies for TypeScript compilation
RUN npm install
RUN npx tsc

# Create the deployment package with Linux dependencies
RUN zip -r lambda.zip dist node_modules

CMD [ "dist/index.handler" ] 