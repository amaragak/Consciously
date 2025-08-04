FROM public.ecr.aws/lambda/nodejs:18

# Install zip
RUN yum install -y zip

WORKDIR /app/nodejs

COPY package.json ./
RUN npm install --production

# Zip inside the container to avoid Windows issues
WORKDIR /app
RUN zip -r sharp-layer.zip nodejs 