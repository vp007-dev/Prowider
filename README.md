# Prowider - Mini Lead Distribution System

A high-performance, real-time, and concurrency-safe Lead Distribution Engine built using **Next.js**, **Mongoose ORM**, **MongoDB Atlas**, and **Vanilla CSS**.

This project simulates a real-world lead routing system (similar to Platforms like Prowider or UrbanCompany) that automatically routes service requests to exactly 3 eligible providers based on mandatory assignment rules and fair round-robin scheduling.

---

## 🚀 Key Problems We Solve

1. **Fair Lead Distribution**: Prevents lead hoarding. Automatically routes remaining allocation slots to vendors who haven't received business in the longest time.
2. **Strict Quota Enforcement**: Ensures providers are never allocated leads past their monthly subscription limits (10 leads/month).
3. **Double Submission Block**: Enforces database-level uniqueness to reject duplicate leads for the same user and service.
4. **Concurrency Safety**: Processes simultaneous requests sequentially to prevent data corruption or race conditions.
5. **Idempotency Protection**: Ensures payment webhooks are processed exactly once, rejecting duplicate triggers.

---

## 🛠️ Tech Stack & Architecture

* **Core Framework**: Next.js 15+ (App Router)
* **Database**: MongoDB Atlas (Cloud Storage)
* **ORM**: Mongoose
* **Styles**: Pristine flat & sleek Vanilla CSS (No Tailwind dependencies)
* **Concurrency Lock**: `async-mutex` process locking

---

## 📊 Features

### 1. Public Customer Form (`/request-service`)
A clean input form where users submit service requests. Includes immediate feedback indicating exactly which 3 providers were allocated to their lead.

### 2. Live Provider Dashboard (`/dashboard`)
Displays the status of all 8 providers, their total leads received, remaining quotas, and lists of assigned lead cards. Automatically updates every 3 seconds without page refreshes using light short-polling.

### 3. Simulation & Webhook Panel (`/test-tools`)
A testing control room where you can:
* Reset monthly quotas to 10 via a simulated webhook.
* Test Webhook Idempotency by sending identical events.
* Generate 10 simultaneous leads instantly to test locking consistency.
* View real-time console execution logs.

---

## ⚙️ Local Setup Instructions

### 1. Prerequisites
Make sure you have Node.js (v18+) installed on your computer.

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in your root directory and paste your MongoDB connection string:
```env
MONGODB_URI=mongodb://<username>:<password>@ac-rmkw7kz-shard-00-00.nkonlc4.mongodb.net:27017,ac-rmkw7kz-shard-00-01.nkonlc4.mongodb.net:27017,ac-rmkw7kz-shard-00-02.nkonlc4.mongodb.net:27017/leaddistribution?ssl=true&replicaSet=atlas-jepb6y-shard-0&authSource=admin&appName=Provider
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser to explore!

---

## 🧠 Engineering Highlights

### The Least-Recently-Assigned (LRA) Algorithm
Instead of storing stateful pointers, the allocator sorts eligible fair-pool providers by `lastAssignedAt` in ascending order (treating `null` as the oldest date). Stamping `lastAssignedAt = now()` on allocation naturally pushes them to the back of the queue.

### Process-Level Serialized Lock
To prevent parallel requests from over-allocating quotas, the allocation logic is secured inside an `async-mutex` block:
```javascript
return await allocatorMutex.runExclusive(async () => {
  // 1. Check duplicate lead
  // 2. Select eligible providers
  // 3. Increment quotas and commit
});
```

---

## ☁️ Deploying on Vercel

1. Push your project folder to your GitHub account.
2. Log into your [Vercel](https://vercel.com) account.
3. Import your project repository.
4. Add the following **Environment Variable** under settings:
   * **Key**: `MONGODB_URI`
   * **Value**: Your cloud connection string.
5. Click **Deploy**!
