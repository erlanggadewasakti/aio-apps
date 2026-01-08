# Use the official Bun image
FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Create a dummy .env file to satisfy the build script (env-cmd)
# NOTE: For production, you should COPY your real .env file here
COPY .env .env
# RUN touch .env

# Build the application
RUN bun run build

# Set environment variables
ENV PORT=3000
ENV NODE_ENV=production

# Expose the port
EXPOSE 3000

# Start the server
CMD ["bun", "run", "--bun", "preview"]
