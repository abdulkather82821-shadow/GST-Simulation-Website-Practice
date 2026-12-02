const { app, BrowserWindow, Menu, shell, dialog, session } = require("electron");
const path = require("path");
const fs = require("fs");

const DEFAULT_PORTAL_URL =
  process.env.GST_PORTAL_URL ||
  "https://gst-simulation-portal.vercel.app";

const CONFIG_PATH = path.join(app.getPath("userData"), "portal-config.json");

function getSavedUrl() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
      if (raw && typeof raw.url === "string" && raw.url.startsWith("http")) {
        return raw.url;
      }
    }
  } catch {
    // ignore invalid config
  }
  return DEFAULT_PORTAL_URL;
}

function saveUrl(url) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify({ url }, null, 2), "utf8");
  } catch {
    // ignore write errors
  }
}

let mainWindow = null;

function createWindow() {
  const targetUrl = getSavedUrl();

  mainWindow = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    title: "GST Simulation Portal — Educational Practice & Study Suite",
    icon: path.join(__dirname, "build", "icon.png"),
    backgroundColor: "#F1F5F9",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadURL(targetUrl).catch(() => {
    mainWindow.loadFile(path.join(__dirname, "offline.html"), {
      query: { url: targetUrl },
    });
  });

  mainWindow.webContents.on("did-fail-load", (_event, errorCode, _desc, validatedURL, isMainFrame) => {
    if (isMainFrame && errorCode !== -3 && !validatedURL.startsWith("file://")) {
      mainWindow.loadFile(path.join(__dirname, "offline.html"), {
        query: { url: validatedURL || targetUrl },
      });
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http")) {
      shell.openExternal(url);
      return { action: "deny" };
    }
    return { action: "allow" };
  });

  const navigateTo = (route) => {
    const base = getSavedUrl().replace(/\/+$/, "");
    mainWindow.loadURL(`${base}${route}`);
  };

  const template = [
    {
      label: "Portal",
      submenu: [
        { label: "Dashboard Home", click: () => navigateTo("/") },
        { label: "Login / Register", click: () => navigateTo("/login") },
        { label: "Returns & PMT-06 Simulator", click: () => navigateTo("/gst-filing") },
        { label: "Study GST Theory (20 Chapters)", click: () => navigateTo("/theory") },
        { label: "Practical Lab (Modules 1-20)", click: () => navigateTo("/practical-lab") },
        { label: "Assessments", click: () => navigateTo("/assessments") },
        { label: "Reports & PDF Workbook", click: () => navigateTo("/reports") },
        { label: "Teacher Dashboard", click: () => navigateTo("/teacher") },
        { type: "separator" },
        {
          label: "Use Live Vercel Portal",
          click: () => {
            saveUrl(DEFAULT_PORTAL_URL);
            mainWindow.loadURL(DEFAULT_PORTAL_URL);
          },
        },
        {
          label: "Use Local Server (http://localhost:3000)",
          click: () => {
            saveUrl("http://localhost:3000");
            mainWindow.loadURL("http://localhost:3000");
          },
        },
        { type: "separator" },
        { label: "Print Current Page", accelerator: "CmdOrCtrl+P", click: () => mainWindow.webContents.print() },
        { role: "quit" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Help",
      submenu: [
        {
          label: "Educational Disclaimer",
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "Educational Simulation Notice",
              message: "GST Simulation Portal — Educational Use Only",
              detail:
                "This desktop application wraps the GST Simulation Portal for academic training.\n\nAll GSTINs, ARNs, CPINs, Challans, Invoices, E-Way Bills, and Returns are simulated educational samples and are NOT valid for actual GST filing.",
            });
          },
        },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  session.defaultSession.on("will-download", (_event, item) => {
    item.setSaveDialogOptions({
      title: "Save GST Educational Document",
      defaultPath: item.getFilename(),
    });
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
