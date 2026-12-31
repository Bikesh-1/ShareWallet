type CreateVirtualAccountInput = {
  groupCode: string;
  groupName: string;
  adminName?: string;
  adminEmail?: string;
  adminPhone?: string;
};

export type GroupVirtualAccountResult = {
  virtualAccountId: string;
  virtualAccountNumber: string;
  virtualIfsc: string;
  virtualUpiId: string | null;
  status: "ACTIVE" | "PENDING" | "FAILED";
};

const CASHFREE_ENV = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";

const CASHFREE_BASE_URL =
  CASHFREE_ENV === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";

function getCashfreeHeaders() {
  const clientId = process.env.CASHFREE_APP_ID || process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_SECRET_KEY || process.env.CASHFREE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing Cashfree API credentials in environment variables.");
  }

  return {
    "Content-Type": "application/json",
    "x-client-id": clientId,
    "x-client-secret": clientSecret,
    "x-api-version": "2023-08-01",
  };
}


export async function createGroupVirtualAccount(
  input: CreateVirtualAccountInput
): Promise<GroupVirtualAccountResult> {
  const cleanCode = input.groupCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const vAccountId = `SW_GRP_${cleanCode}`;


  if (process.env.CASHFREE_USE_MOCK_VAN === "true" && CASHFREE_ENV === "sandbox") {
    const suffix = cleanCode.slice(-6).padStart(6, "0");
    return {
      virtualAccountId: vAccountId,
      virtualAccountNumber: `999900${suffix}`,
      virtualIfsc: "IDFB0010201",
      virtualUpiId: `sw.${cleanCode.toLowerCase()}@cashfree`,
      status: "ACTIVE",
    };
  }

  const response = await fetch(`${CASHFREE_BASE_URL}/easy-split/vendors`, {
    method: "POST",
    headers: getCashfreeHeaders(),
    body: JSON.stringify({
      vendor_id: vAccountId,
      status: "ACTIVE",
      name: input.groupName.slice(0, 60),
      email: input.adminEmail || `${cleanCode.toLowerCase()}@sharewallet.app`,
      phone: input.adminPhone || "9999999999",
      verify_account: false,
      dashboard_access: false,
      schedule_option: 1,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `Cashfree virtual account creation failed (${response.status})`
    );
  }

  return {
    virtualAccountId: data?.vendor_id || vAccountId,
    virtualAccountNumber: data?.virtual_account_number || data?.account_number || `VAN_${cleanCode}`,
    virtualIfsc: data?.ifsc || "IDFB0010201",
    virtualUpiId: data?.upi_id || null,
    status: "ACTIVE",
  };
}