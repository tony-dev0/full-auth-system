import request from "supertest";
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import bcrypt from "bcrypt";
import { jest } from "@jest/globals";

dotenv.config();
process.env.JWT = process.env.JWT || "test-secret";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";
process.env.EMAIL_HOST = process.env.EMAIL_HOST || "smtp.example.com";
process.env.EMAIL_USER = process.env.EMAIL_USER || "test@example.com";
process.env.EMAIL_PASS = process.env.EMAIL_PASS || "secret";

let app;
let authRoute;
let User;

class MockUser {
  static store = [];

  constructor(data = {}) {
    this._id = data._id || `user-${MockUser.store.length + 1}`;
    this.username = data.username;
    this.email = data.email;
    this.password = data.password;
    this.phone = data.phone;
    this.createdAt = data.createdAt;
    this.refreshTokens = data.refreshTokens || [];
    this.resetPasswordToken = data.resetPasswordToken;
    this.resetPasswordExpires = data.resetPasswordExpires;
    this._doc = { ...this };
  }

  async save() {
    this._doc = { ...this };
    const index = MockUser.store.findIndex((item) => item._id === this._id);
    if (index >= 0) {
      MockUser.store[index] = this;
    } else {
      MockUser.store.push(this);
    }
    return this;
  }

  static async findOne(query = {}) {
    return (
      MockUser.store.find((item) => {
        if (query.email !== undefined && item.email !== query.email)
          return false;
        if (query.resetPasswordToken !== undefined) {
          if (item.resetPasswordToken !== query.resetPasswordToken)
            return false;
        }
        if (query.resetPasswordExpires && query.resetPasswordExpires.$gt) {
          return (
            item.resetPasswordExpires &&
            item.resetPasswordExpires > query.resetPasswordExpires.$gt
          );
        }
        return true;
      }) || null
    );
  }

  static async insertMany(docs) {
    const created = [];
    for (const doc of docs) {
      const user = new MockUser(doc);
      await user.save();
      created.push(user);
    }
    return created;
  }

  static async findById(id) {
    return MockUser.store.find((item) => item._id === id) || null;
  }

  static async create(data) {
    const user = new MockUser(data);
    await user.save();
    return user;
  }

  static async deleteMany() {
    MockUser.store = [];
  }
}

jest.unstable_mockModule("nodemailer", () => ({
  default: {
    createTransport: () => ({
      sendMail: async () => ({ accepted: ["test@example.com"] }),
    }),
  },
}));

jest.unstable_mockModule("../models/User.js", () => ({
  default: MockUser,
}));

beforeAll(async () => {
  ({ default: authRoute } = await import("../routes/auth.js"));
  ({ default: User } = await import("../models/User.js"));

  app = express();
  app.use(cookieParser());
  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use("/api/auth", authRoute);
});

afterEach(async () => {
  await User.deleteMany();
});

jest.setTimeout(15000);

describe("Auth routes", () => {
  it("registers a new user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      username: "tester",
      email: "tester@example.com",
      password: "password123",
      phone: "+1234567890",
    });

    expect(res.status).toBe(200);
    expect(res.body).toBeDefined();
  });

  it("logs in with valid credentials", async () => {
    const passwordHash = bcrypt.hashSync("password123", 10);
    await User.create({
      username: "tester",
      email: "tester@example.com",
      password: passwordHash,
      createdAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "tester@example.com", password: "password123" });

    expect(res.status).toBe(200);
    expect(res.body.login).toBe(true);
    expect(res.body.details.email).toBe("tester@example.com");
  });

  it("sends a reset email for an existing account", async () => {
    const passwordHash = bcrypt.hashSync("password123", 10);
    await User.create({
      username: "tester",
      email: "reset@example.com",
      password: passwordHash,
      createdAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "reset@example.com" });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain("reset link");
  });

  it("resets the password with a valid token", async () => {
    const passwordHash = bcrypt.hashSync("password123", 10);
    const user = await User.create({
      username: "tester",
      email: "reset2@example.com",
      password: passwordHash,
      createdAt: new Date().toISOString(),
    });

    const token = "test-reset-token";
    const crypto = await import("crypto");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
    await user.save();

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "newPassword123" });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Password reset successful");

    const updatedUser = await User.findById(user._id);
    expect(updatedUser.password).not.toBe(passwordHash);
  });
});
