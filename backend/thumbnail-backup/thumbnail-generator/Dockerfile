FROM public.ecr.aws/lambda/nodejs:18

# Set working directory
WORKDIR /opt

# Install zip
RUN yum install -y zip

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build the TypeScript code
RUN npm run build

# Create the deployment package
RUN zip -r lambda.zip dist/ node_modules/

# The zip file will be available at /opt/lambda.zip 