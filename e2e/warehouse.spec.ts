import { test, expect } from '@playwright/test';

// Evaluation environment variables per specification
const ADMIN_USER = process.env.EVAL_ADMIN_USERNAME || 'demo_admin';
const ADMIN_PASS = process.env.EVAL_ADMIN_PASSWORD || 'AdminEval@Pass2026!';

const AUDITOR_USER = process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor';
const AUDITOR_PASS = process.env.EVAL_AUDITOR_PASSWORD || 'AuditorEval@Pass2026!';

const TECH_USER = process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician';
const TECH_PASS = process.env.EVAL_TECHNICIAN_PASSWORD || 'TechEval@Pass2026!';

const API_BASE = (process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

test.describe('Warehouse Management System E2E Suite', () => {

  test('1. Authentication: Technician login and floor map initialization', async ({ page }) => {
    await page.goto('/');

    // Check login page title
    await expect(page.getByText('IIT Bombay Warehouse Management')).toBeVisible();

    // Fill credentials
    await page.fill('input[type="text"]', TECH_USER);
    await page.fill('input[type="password"]', TECH_PASS);
    await page.click('button[type="submit"]');

    // Wait for floor console
    await expect(page.getByText('Warehouse Floor')).toBeVisible();

    // Verify Legend presence
    await expect(page.getByText('Transfer (A1)')).toBeVisible();
    await expect(page.getByText(/Free \(\d+\)/)).toBeVisible();
    await expect(page.getByText(/Occupied \(\d+\)/)).toBeVisible();

    // Verify Transfer Point A1 is rendered distinctly
    const cellA1 = page.locator('button:has-text("A1")').first();
    await expect(cellA1).toBeVisible();
    await expect(cellA1).toContainText('Transfer');
  });

  test('2. Stock Operations: Technician load and unload pallet workflow', async ({ page }) => {
    await page.goto('/');

    // Login as technician
    await page.fill('input[type="text"]', TECH_USER);
    await page.fill('input[type="password"]', TECH_PASS);
    await page.click('button[type="submit"]');
    await expect(page.getByText('Warehouse Floor')).toBeVisible();

    // Open Load dialog
    await page.click('button:has-text("Load Pallet")');
    await expect(page.getByRole('heading', { name: 'Load Pallet' })).toBeVisible();

    // Fill load form
    const testPalletNum = `PAL-TEST-${Date.now().toString().slice(-4)}`;
    await page.fill('input[placeholder="PAL-2045"]', testPalletNum);
    await page.fill('input[placeholder="BC-9941-X"]', 'BC-TEST-99');
    await page.fill('input[placeholder="Solar Inverters"]', 'Optical Sensors Test');

    // Submit Load
    await page.click('button:has-text("Confirm Load")');

    // Verify success confirmation message
    await expect(page.getByText('successfully transferred from A1 to')).toBeVisible({ timeout: 10000 });

    // Inspect the newly loaded pallet on the map
    const newlyLoadedCell = page.locator(`button:has-text("${testPalletNum}")`).first();
    await expect(newlyLoadedCell).toBeVisible();
    await newlyLoadedCell.click();

    // Check detail drawer shows pallet details
    await expect(page.getByText(testPalletNum, { exact: true })).toBeVisible();

    // Now execute Unload
    await page.click('button:has-text("Unload Pallet")');

    // Verify unload notification and removal from active stock
    await expect(page.getByText('returned from')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('checked out of warehouse stock')).toBeVisible();
  });

  test('3. Shuttle Status: All authenticated roles can inspect shuttle telemetry', async ({ page }) => {
    await page.goto('/');

    // Login as technician
    await page.fill('input[type="text"]', TECH_USER);
    await page.fill('input[type="password"]', TECH_PASS);
    await page.click('button[type="submit"]');

    // Navigate to Shuttle tab
    await page.click('button:has-text("Shuttle")');
    await expect(page.getByRole('heading', { name: 'Shuttle Status' })).toBeVisible();

    // Verify telemetry fields backed by DB
    await expect(page.getByText('SHUTTLE-01').first()).toBeVisible();
    await expect(page.getByText('Battery')).toBeVisible();
    await expect(page.getByText('IDLE').first()).toBeVisible();
  });

  test('4. Auditor Access: Read-only access and 7-day occupancy metrics', async ({ page }) => {
    await page.goto('/');

    // Login as Auditor
    await page.fill('input[type="text"]', AUDITOR_USER);
    await page.fill('input[type="password"]', AUDITOR_PASS);
    await page.click('button[type="submit"]');

    // Verify Auditor badge indicates read-only
    await expect(page.getByText('Auditor (Read-only)').first()).toBeVisible();

    // Verify load button is NOT present for auditor
    await expect(page.locator('button:has-text("Load Pallet")')).not.toBeVisible();

    // Navigate to Dashboard
    await page.click('button:has-text("Dashboard")');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // Verify metrics cards and 7-day history chart
    await expect(page.getByText('Occupancy Rate')).toBeVisible();
    await expect(page.getByText('Free Capacity')).toBeVisible();
    await expect(page.getByText('7-Day Occupancy')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Inventory' })).toBeVisible();
  });

  test('5. Admin Privileges: User administration and access management', async ({ page }) => {
    await page.goto('/');

    // Login as Admin
    await page.fill('input[type="text"]', ADMIN_USER);
    await page.fill('input[type="password"]', ADMIN_PASS);
    await page.click('button[type="submit"]');

    // Verify Admin label and Users tab
    await expect(page.getByText('Admin', { exact: true }).first()).toBeVisible();
    await page.click('button:has-text("Users")');

    // Verify User Management view
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
    await expect(page.getByText('New User')).toBeVisible();

    // Verify demo accounts exist in the table
    const usersTable = page.locator('table');
    await expect(usersTable.getByText(ADMIN_USER, { exact: true })).toBeVisible();
    await expect(usersTable.getByText(AUDITOR_USER, { exact: true })).toBeVisible();
    await expect(usersTable.getByText(TECH_USER, { exact: true })).toBeVisible();
  });

  test('6. Multi-Session Sync: Floor changes propagate to another session within 5 seconds', async ({ browser }) => {
    const contextTech = await browser.newContext();
    const contextAuditor = await browser.newContext();
    const techPage = await contextTech.newPage();
    const auditorPage = await contextAuditor.newPage();

    try {
      // Login Technician in Session 1
      await techPage.goto('/');
      await techPage.fill('input[type="text"]', TECH_USER);
      await techPage.fill('input[type="password"]', TECH_PASS);
      await techPage.click('button[type="submit"]');
      await expect(techPage.getByText('Warehouse Floor')).toBeVisible();

      // Login Auditor in Session 2 (viewing same floor)
      await auditorPage.goto('/');
      await auditorPage.fill('input[type="text"]', AUDITOR_USER);
      await auditorPage.fill('input[type="password"]', AUDITOR_PASS);
      await auditorPage.click('button[type="submit"]');
      await expect(auditorPage.getByText('Warehouse Floor')).toBeVisible();

      // Technician loads a pallet
      const syncPallet = `PAL-SYNC-${Date.now().toString().slice(-4)}`;
      await techPage.click('button:has-text("Load Pallet")');
      await techPage.fill('input[placeholder="PAL-2045"]', syncPallet);
      await techPage.fill('input[placeholder="BC-9941-X"]', 'BC-SYNC-01');
      await techPage.fill('input[placeholder="Solar Inverters"]', 'Sync Check Unit');
      await techPage.click('button:has-text("Confirm Load")');
      await expect(techPage.getByText('successfully transferred from A1 to')).toBeVisible({ timeout: 10000 });

      // Auditor session should reflect the new pallet within 5 seconds via polling
      await expect(auditorPage.locator(`button:has-text("${syncPallet}")`).first()).toBeVisible({ timeout: 5000 });

      // Clean up by unloading the test pallet
      await techPage.locator(`button:has-text("${syncPallet}")`).first().click();
      await techPage.click('button:has-text("Unload Pallet")');
      await expect(techPage.getByText('checked out of warehouse stock')).toBeVisible({ timeout: 10000 });
    } finally {
      await contextTech.close();
      await contextAuditor.close();
    }
  });

  test('7. Backend Safeguards: API enforces RBAC and rejects invalid A1 storage', async ({ request }) => {
    // Login as Auditor via API
    const auditorLogin = await request.post(`${API_BASE}/api/auth/login/`, {
      data: { username: AUDITOR_USER, password: AUDITOR_PASS },
    });
    expect(auditorLogin.ok()).toBeTruthy();
    const { access: auditorToken } = await auditorLogin.json();

    // Auditor cannot load pallets or view user list
    const forbiddenLoad = await request.post(`${API_BASE}/api/locations/B1/load/`, {
      headers: { Authorization: `Bearer ${auditorToken}` },
      data: { pallet_number: 'PAL-NO', barcode: 'BC-NO', item_name: 'Forbidden', quantity: 1 },
    });
    expect(forbiddenLoad.status()).toBe(403);

    const forbiddenUsers = await request.get(`${API_BASE}/api/auth/users/`, {
      headers: { Authorization: `Bearer ${auditorToken}` },
    });
    expect(forbiddenUsers.status()).toBe(403);

    // Login as Technician via API
    const techLogin = await request.post(`${API_BASE}/api/auth/login/`, {
      data: { username: TECH_USER, password: TECH_PASS },
    });
    expect(techLogin.ok()).toBeTruthy();
    const { access: techToken } = await techLogin.json();

    // Technician cannot access dashboard or load into A1 transfer point
    const forbiddenDash = await request.get(`${API_BASE}/api/dashboard/`, {
      headers: { Authorization: `Bearer ${techToken}` },
    });
    expect(forbiddenDash.status()).toBe(403);

    const invalidA1Load = await request.post(`${API_BASE}/api/locations/A1/load/`, {
      headers: { Authorization: `Bearer ${techToken}` },
      data: { pallet_number: 'PAL-A1', barcode: 'BC-A1', item_name: 'Invalid A1', quantity: 1 },
    });
    expect(invalidA1Load.status()).toBe(400);
  });

});
