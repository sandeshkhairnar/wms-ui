import { test, expect } from '@playwright/test';

// Evaluation environment variables per specification
const ADMIN_USER = process.env.EVAL_ADMIN_USERNAME || 'demo_admin';
const ADMIN_PASS = process.env.EVAL_ADMIN_PASSWORD || 'AdminEval@Pass2026!';

const AUDITOR_USER = process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor';
const AUDITOR_PASS = process.env.EVAL_AUDITOR_PASSWORD || 'AuditorEval@Pass2026!';

const TECH_USER = process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician';
const TECH_PASS = process.env.EVAL_TECHNICIAN_PASSWORD || 'TechEval@Pass2026!';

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
    await expect(page.getByText('5×5 Warehouse Floor Grid')).toBeVisible();

    // Verify Legend presence
    await expect(page.getByText('A1 Transfer Point (Transient)')).toBeVisible();
    await expect(page.getByText('Free Location')).toBeVisible();
    await expect(page.getByText('Occupied Location')).toBeVisible();

    // Verify Transfer Point A1 is rendered distinctly
    const cellA1 = page.locator('button:has-text("A1")').first();
    await expect(cellA1).toBeVisible();
    await expect(cellA1).toContainText('TRANSFER');
  });

  test('2. Stock Operations: Technician load and unload pallet workflow', async ({ page }) => {
    await page.goto('/');

    // Login as technician
    await page.fill('input[type="text"]', TECH_USER);
    await page.fill('input[type="password"]', TECH_PASS);
    await page.click('button[type="submit"]');
    await expect(page.getByText('5×5 Warehouse Floor Grid')).toBeVisible();

    // Open Load dialog
    await page.click('button:has-text("Load Pallet")');
    await expect(page.getByText('Load New Pallet')).toBeVisible();

    // Fill load form
    const testPalletNum = `PAL-TEST-${Date.now().toString().slice(-4)}`;
    await page.fill('input[placeholder="e.g. PAL-2045"]', testPalletNum);
    await page.fill('input[placeholder="e.g. BC-9941-X"]', 'BC-TEST-99');
    await page.fill('input[placeholder="e.g. High-Voltage Relay Modules"]', 'Optical Sensors Test');

    // Submit Load
    await page.click('button:has-text("Execute Load Transfer")');

    // Verify success confirmation message
    await expect(page.getByText('successfully transferred from A1 to')).toBeVisible({ timeout: 10000 });

    // Inspect the newly loaded pallet on the map
    const newlyLoadedCell = page.locator(`button:has-text("${testPalletNum}")`).first();
    await expect(newlyLoadedCell).toBeVisible();
    await newlyLoadedCell.click();

    // Check detail drawer shows pallet details
    await expect(page.getByText('Stored Pallet Details')).toBeVisible();
    await expect(page.getByText(testPalletNum)).toBeVisible();

    // Now execute Unload
    await page.click('button:has-text("Unload Pallet from")');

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
    await page.click('button:has-text("Shuttle Status")');
    await expect(page.getByText('Floor Transfer Shuttle Status')).toBeVisible();

    // Verify telemetry fields
    await expect(page.getByText('SHUTTLE-01')).toBeVisible();
    await expect(page.getByText('Battery Charge Level')).toBeVisible();
    await expect(page.getByText('Telemetry Health')).toBeVisible();
  });

  test('4. Auditor Access: Read-only access and 7-day occupancy metrics', async ({ page }) => {
    await page.goto('/');

    // Login as Auditor
    await page.fill('input[type="text"]', AUDITOR_USER);
    await page.fill('input[type="password"]', AUDITOR_PASS);
    await page.click('button[type="submit"]');

    // Verify Auditor badge indicates read-only
    await expect(page.getByText('Auditor (Read-only)')).toBeVisible();

    // Verify load button is NOT present for auditor
    await expect(page.locator('button:has-text("Load Pallet (A1 ➔ Storage)")')).not.toBeVisible();

    // Navigate to Auditor Dashboard
    await page.click('button:has-text("Auditor Dashboard")');
    await expect(page.getByText('Auditor Dashboard & Inspection')).toBeVisible();

    // Verify metrics cards and 7-day history chart
    await expect(page.getByText('Occupancy Rate')).toBeVisible();
    await expect(page.getByText('Free Capacity')).toBeVisible();
    await expect(page.getByText('7-Day Occupancy History & Free Capacity')).toBeVisible();
    await expect(page.getByText('Active Pallet Inventory Inspection')).toBeVisible();
  });

  test('5. Admin Privileges: User administration and access management', async ({ page }) => {
    await page.goto('/');

    // Login as Admin
    await page.fill('input[type="text"]', ADMIN_USER);
    await page.fill('input[type="password"]', ADMIN_PASS);
    await page.click('button[type="submit"]');

    // Verify Admin badge and User Administration tab
    await expect(page.getByText('Admin', { exact: false })).toBeVisible();
    await page.click('button:has-text("User Administration")');

    // Verify User Management view
    await expect(page.getByText('Create users, set/reset passwords')).toBeVisible();
    await expect(page.getByText('Create New User')).toBeVisible();

    // Verify demo accounts exist in the table
    await expect(page.getByText(ADMIN_USER)).toBeVisible();
    await expect(page.getByText(AUDITOR_USER)).toBeVisible();
    await expect(page.getByText(TECH_USER)).toBeVisible();
  });

});
