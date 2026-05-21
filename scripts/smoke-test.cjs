const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const mode = process.argv[2] || "dev";
const port = Number(process.env.SMOKE_PORT || 3100);
const baseUrl = `http://127.0.0.1:${port}`;
const nextRunner = path.join(root, "scripts", "run-next.cjs");
const nextDir = path.join(root, ".next");
const runId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const adminInviteCode = "smoke-admin-invite";
const smokeGigTitle = `Smoke verified gig ${runId}`;

const publicRoutes = [
  ["/", "Hire Talent. Pay Securely. No Middlemen."],
  ["/login", "Forgot password?"],
  ["/register", "Create account"],
];

const roleProfiles = {
  freelancer: {
    credentials: {
      fullName: "Smoke Freelancer",
      email: `freelancer-${runId}@freelancechain.test`,
      password: "Freelancer123",
      role: "freelancer",
    },
    routes: [
      ["/freelancer/dashboard", "Recent orders"],
      ["/freelancer/gigs", "My Gigs"],
      ["/freelancer/gigs/create", "Publish Gig"],
      ["/freelancer/orders", "Order queue"],
      ["/freelancer/earnings", "Withdraw Earnings"],
      ["/freelancer/proposals", "Sent proposals"],
      ["/freelancer/profile", "Profile settings"],
    ],
  },
  client: {
    credentials: {
      fullName: "Smoke Client",
      email: `client-${runId}@freelancechain.test`,
      password: "Client123",
      role: "client",
    },
    routes: [
  ["/client/dashboard", "Active contracts"],
  ["/client/marketplace", "No gigs available"],
      ["/client/contracts", "Contract list"],
  ["/client/contracts/create", "Fund Escrow"],
      ["/client/reviews", "marketplace trust signals"],
  ["/client/profile", "Profile settings"],
      ["/messages", "No conversations"],
      ["/notifications", "Loading notifications"],
    ],
  },
  admin: {
    credentials: {
      fullName: "Smoke Admin",
      email: `admin-${runId}@freelancechain.test`,
      password: "Admin123",
      role: "admin",
      inviteCode: adminInviteCode,
    },
    routes: [
  ["/admin/dashboard", "Recent fraud alerts"],
  ["/admin/kyc", "Verification queue"],
  ["/admin/fraud-alerts", "Alert queue"],
      ["/admin/fraud", "Alert queue"],
      ["/admin/users", "User directory"],
      ["/admin/disputes", "Open disputes"],
      ["/admin/reports", "Escrow volume"],
  ["/admin/profile", "Profile settings"],
    ],
  },
};

const apiChecks = [
  ["client", "/api/auth/session", () => roleProfiles.client.credentials.email],
  ["client", "/api/gigs", () => smokeGigTitle],
  ["client", "/api/contracts", "contracts"],
  ["client", "/api/recommendations?q=solidity", "recommendations"],
  ["admin", "/api/admin/fraud-alerts", "alerts"],
  ["admin", "/api/admin/kyc", "users"],
];

function cleanNext() {
  if (fs.existsSync(nextDir)) {
    fs.rmSync(nextDir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 250,
    });
  }
}

function extractStaticAssets(html) {
  const urls = new Set();
  const pattern = /\b(?:href|src)="([^"]+)"/g;
  let match;

  while ((match = pattern.exec(html))) {
    const url = match[1].replace(/&amp;/g, "&");

    if (url.startsWith("/_next/static/")) {
      urls.add(url);
    }
  }

  return urls;
}

async function fetchText(url, cookie) {
  const response = await fetch(url, {
    redirect: "manual",
    headers: cookie ? { Cookie: cookie } : undefined,
  });
  const text = await response.text();

  return { response, text };
}

async function login({ email, password }) {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const text = await response.text();

  if (response.status !== 200) {
    throw new Error(`Login failed for ${email}: HTTP ${response.status}\n${text}`);
  }

  const setCookie = response.headers.get("set-cookie");

  if (!setCookie) {
    throw new Error(`Login did not set auth cookie for ${email}`);
  }

  return setCookie.split(";")[0];
}

async function register({ fullName, email, password, role, inviteCode }) {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName, email, password, role, inviteCode }),
  });
  const text = await response.text();

  if (response.status !== 201) {
    throw new Error(`Register failed for ${email}: HTTP ${response.status}\n${text}`);
  }

  console.log(`OK register ${role}`);
}

async function createGig(cookie) {
  const response = await fetch(`${baseUrl}/api/gigs`, {
    method: "POST",
    redirect: "manual",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify({
      title: smokeGigTitle,
      category: "Development",
      description: "Smoke-tested active gig.",
      skills: ["Next.js"],
      pricingTiers: [
        {
          name: "Basic",
          price: 0.25,
          deliveryDays: 3,
          description: "Smoke basic package",
          features: [],
        },
        {
          name: "Standard",
          price: 0.5,
          deliveryDays: 5,
          description: "Smoke standard package",
          features: [],
        },
        {
          name: "Premium",
          price: 1,
          deliveryDays: 7,
          description: "Smoke premium package",
          features: [],
        },
      ],
      deliveryDays: 3,
      status: "ACTIVE",
    }),
  });
  const text = await response.text();

  if (response.status !== 201) {
    throw new Error(`Gig creation failed: HTTP ${response.status}\n${text}`);
  }

  console.log("OK create gig");
}

async function waitForServer(proc, logLines) {
  const deadline = Date.now() + 120000;
  let lastError = "";

  while (Date.now() < deadline) {
    if (proc.exitCode !== null) {
      throw new Error(
        `Next dev exited early with code ${proc.exitCode}\n${logLines.join("")}`,
      );
    }

    try {
      const { response } = await fetchText(`${baseUrl}/`);

      if (response.status === 200) {
        return;
      }

      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error.message;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error(`Timed out waiting for ${baseUrl}: ${lastError}`);
}

async function main() {
  if (!["dev", "start"].includes(mode)) {
    throw new Error(`Unsupported smoke mode: ${mode}`);
  }

  if (mode === "dev") {
    cleanNext();
  }

  const logLines = [];
  const proc = spawn(
    process.execPath,
    [nextRunner, mode, "-p", String(port)],
    {
      cwd: root,
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        FIREBASE_USE_MEMORY_DB: "1",
        FREELANCECHAIN_ADMIN_INVITE:
          process.env.FREELANCECHAIN_ADMIN_INVITE || adminInviteCode,
        NODE_OPTIONS: [
          process.env.NODE_OPTIONS || "",
          "--require=./scripts/patch-readlink.cjs",
        ]
          .filter(Boolean)
          .join(" "),
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  proc.stdout.on("data", (chunk) => logLines.push(chunk.toString()));
  proc.stderr.on("data", (chunk) => logLines.push(chunk.toString()));

  try {
    await waitForServer(proc, logLines);

    const assets = new Set();

    for (const [route, expected] of publicRoutes) {
      const { response, text } = await fetchText(`${baseUrl}${route}`);

      if (response.status !== 200) {
        throw new Error(`${route} returned HTTP ${response.status}`);
      }

      if (!text.includes(expected)) {
        throw new Error(`${route} did not include expected text: ${expected}`);
      }

      for (const asset of extractStaticAssets(text)) {
        assets.add(asset);
      }

      console.log(`OK ${route}`);
    }

    const cookies = {};

    for (const [role, profile] of Object.entries(roleProfiles)) {
      await register(profile.credentials);
      cookies[role] = await login(profile.credentials);

      if (role === "freelancer") {
        await createGig(cookies[role]);
      }

      for (const [route, expected] of profile.routes) {
        const { response, text } = await fetchText(`${baseUrl}${route}`, cookies[role]);

        if (response.status !== 200) {
          throw new Error(`${route} returned HTTP ${response.status}`);
        }

        if (!text.includes(expected)) {
          throw new Error(`${route} did not include expected text: ${expected}`);
        }

        for (const asset of extractStaticAssets(text)) {
          assets.add(asset);
        }

        console.log(`OK ${route}`);
      }
    }

    for (const [role, route, expected] of apiChecks) {
      const { response, text } = await fetchText(`${baseUrl}${route}`, cookies[role]);

      if (response.status !== 200) {
        throw new Error(`${route} returned HTTP ${response.status}`);
      }

      const expectedText = typeof expected === "function" ? expected() : expected;

      if (!text.includes(expectedText)) {
        throw new Error(`${route} did not include expected text: ${expectedText}`);
      }

      console.log(`OK ${route}`);
    }

    for (const asset of assets) {
      const { response } = await fetchText(`${baseUrl}${asset}`);

      if (response.status !== 200) {
        throw new Error(`${asset} returned HTTP ${response.status}`);
      }

      console.log(`OK ${asset}`);
    }

    console.log(
      `${mode} smoke test passed: ${
        publicRoutes.length +
        Object.values(roleProfiles).reduce((sum, profile) => sum + profile.routes.length, 0)
      } routes, ${apiChecks.length} API checks, ${assets.size} static assets`,
    );
  } finally {
    proc.kill("SIGTERM");
    setTimeout(() => {
      if (proc.exitCode === null) {
        proc.kill("SIGKILL");
      }
    }, 1000);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
