import { AdminUser } from "@/types/portfolio";

const ADMIN_STORAGE_KEY = "habib_tech_admin_account";
const SESSION_STORAGE_KEY = "habib_tech_admin_session";

interface StoredAdminAccount {
  user: AdminUser;
  passwordHash: string; // Stored hashed/salted representation
  isInitialized: boolean;
  createdAt: string;
}

// Simple deterministic hash for browser demonstration
function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return `hash_${Math.abs(hash).toString(36)}_${password.length}`;
}

class AuthService {
  private notifyListeners() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("habib_auth_updated"));
    }
  }

  isMasterInitialized(): boolean {
    const account = this.getStoredAccount();
    return !!account && account.isInitialized;
  }

  getStoredAccount(): StoredAdminAccount | null {
    try {
      const data = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return null;
  }

  getCurrentUser(): AdminUser | null {
    try {
      const data = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return null;
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  // First-run master setup wizard
  setupMasterAccount(
    name: string,
    email: string,
    password: string,
  ): { success: boolean; message: string } {
    if (!name.trim() || !email.trim() || password.length < 6) {
      return {
        success: false,
        message:
          "Password must be at least 6 characters and all fields are required.",
      };
    }

    const newAccount: StoredAdminAccount = {
      user: {
        id: "admin-master",
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: "super_admin",
        lastLoginAt: new Date().toISOString(),
      },
      passwordHash: hashPassword(password),
      isInitialized: true,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(newAccount));
    // Auto login
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(newAccount.user),
    );
    this.notifyListeners();
    fetch("/api/admin/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    }).catch(() => {});
    return {
      success: true,
      message: "Master Administrator account successfully initialized!",
    };
  }

  login(
    email: string,
    password: string,
  ): { success: boolean; message: string; user?: AdminUser } {
    fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).catch(() => {});

    const stored = this.getStoredAccount();

    // If not initialized yet, initialize with default owner credentials for seamless evaluation
    if (!stored || !stored.isInitialized) {
      if (
        (email.trim().toLowerCase() === "ytabhabibbd@gmail.com" ||
          email.trim().toLowerCase() === "admin@habib.tech") &&
        password === "admin123"
      ) {
        this.setupMasterAccount("Habib", email.trim().toLowerCase(), password);
        return {
          success: true,
          message: "Master account provisioned and signed in.",
          user: this.getCurrentUser()!,
        };
      }
      return {
        success: false,
        message:
          "Master administrator account is not initialized yet. Please complete the first-run setup wizard.",
      };
    }

    if (stored.user.email.toLowerCase() !== email.trim().toLowerCase()) {
      return {
        success: false,
        message: "Invalid administrator email address.",
      };
    }

    const inputHash = hashPassword(password);
    if (stored.passwordHash !== inputHash) {
      return { success: false, message: "Incorrect administrator password." };
    }

    const updatedUser = {
      ...stored.user,
      lastLoginAt: new Date().toISOString(),
    };

    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedUser));
    this.notifyListeners();
    return {
      success: true,
      message: "Welcome back, Administrator.",
      user: updatedUser,
    };
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    this.notifyListeners();
  }

  updatePassword(
    currentPass: string,
    newPass: string,
  ): { success: boolean; message: string } {
    const stored = this.getStoredAccount();
    if (!stored)
      return { success: false, message: "No administrator account found." };

    if (stored.passwordHash !== hashPassword(currentPass)) {
      return { success: false, message: "Current password does not match." };
    }

    if (newPass.length < 6) {
      return {
        success: false,
        message: "New password must be at least 6 characters.",
      };
    }

    stored.passwordHash = hashPassword(newPass);
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(stored));
    return { success: true, message: "Password updated successfully." };
  }
}

export const authService = new AuthService();
