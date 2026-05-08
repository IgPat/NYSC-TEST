# Test Logs & Reports Configuration

## Overview

Your Playwright tests are now configured to generate **downloadable logs and reports** after every test run. Multiple report formats are available for different use cases.

---

## 📊 Reports Generated

After running `npm test`, the following files are automatically created:

### 1. **HTML Report** (Interactive Dashboard)

- **Location**: `playwright-report/index.html`
- **Use Case**: Visual inspection, debugging, CI/CD dashboards
- **Includes**:
  - Test results with pass/fail status
  - Screenshots on failures
  - Video recordings on failures
  - Detailed traces for debugging
  - Execution timeline

### 2. **JSON Report** (Machine-readable)

- **Location**: `test-results/test-results.json`
- **Use Case**: Programmatic access, custom dashboards, integrations
- **Includes**: Structured test data, durations, errors, status

### 3. **JUnit XML Report** (CI/CD Integration)

- **Location**: `test-results/junit.xml`
- **Use Case**: Jenkins, GitHub Actions, GitLab CI, Azure Pipelines
- **Includes**: Test results in standard format for CI systems

### 4. **Individual Test Folders** (Detailed Results)

- **Location**: `test-results/[test-name-[hash]]/`
- **Includes**: Screenshots, videos, traces, error contexts

---

## 🚀 How to Access & Download Logs

### View HTML Report in Browser

```bash
npm run test:report
```

This opens the latest HTML report in your default browser.

### List All Available Reports

```bash
node scripts/generate-report.js list
```

Shows all report files and their locations.

### Open Report Manually

1. After tests complete, navigate to `playwright-report/` folder
2. Open `index.html` in your browser
3. Explore test results, screenshots, videos, and traces

### Download Report Files

1. **JSON Report**: `test-results/test-results.json`
2. **XML Report**: `test-results/junit.xml`
3. **HTML Report**: Entire `playwright-report/` folder

---

## 📁 File Locations

```
project-root/
├── playwright-report/           ← HTML interactive report
├── test-results/
│   ├── test-results.json       ← JSON format
│   ├── junit.xml               ← JUnit XML format
│   └── [test-name-hash]/       ← Individual test results
└── test-reports-archive/       ← Archived reports
```

---

## 🎯 Useful npm Scripts

```bash
# Run tests and generate all reports
npm test

# Run tests in headed mode (see browser)
npm test:headed

# Open the latest HTML report
npm run test:report

# Debug a specific test
npm run test:debug

# List all available reports
node scripts/generate-report.js list

# Archive test results with timestamp
node scripts/generate-report.js archive

# Clean up report folders (keeps JSON/XML)
node scripts/generate-report.js clean
```

---

## 🔧 Configuration Details

These settings are in `playwright.config.ts`:

### Reporters Enabled

```typescript
reporter: [
  ["html", { outputFolder: "playwright-report", open: "never" }],
  ["json", { outputFile: "test-results/test-results.json" }],
  ["junit", { outputFile: "test-results/junit.xml" }],
  ["list"], // Console output
];
```

### Capture Settings

```typescript
use: {
  trace: 'on-first-retry',           // Capture traces on failures
  screenshot: 'only-on-failure',     // Capture screenshots on failures
  video: 'retain-on-failure',        // Capture videos on failures
}
```

---

## 💾 Continuous Integration (CI/CD)

### GitHub Actions Example

```yaml
- name: Run tests
  run: npm test

- name: Upload test results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
    retention-days: 14
```

### JUnit XML for Jenkins/GitLab

The `junit.xml` report is automatically created and can be configured in your CI system to display test results natively.

---

## 📝 What Each Report Contains

### HTML Report Features

✅ Test status (passed/failed)  
✅ Test duration and timeline  
✅ Screenshots on failures  
✅ Video recordings on failures  
✅ Full execution traces  
✅ Detailed error messages  
✅ Browser console logs  
✅ Network activity (optional)

### JSON Report Features

✅ Structured test metadata  
✅ Parameterized test data  
✅ Execution timestamps  
✅ Duration metrics  
✅ Error details and stack traces

### XML Report Features

✅ JUnit standard format  
✅ Test suite organization  
✅ Pass/fail/skip counts  
✅ Test names and durations

---

## 🎨 Viewing Test Artifacts

After a test fails:

1. **Run**: `npm run test:report`
2. **Click on the failed test**
3. **View available attachments**:
   - 📸 Screenshots
   - 🎬 Video recording
   - 🔍 Execution trace
   - 📋 Console logs
   - 🌐 Network requests

---

## 🔄 Best Practices

1. **After Each Test Run**: Run `npm run test:report` to view results
2. **Before Committing**: Check the HTML report to ensure all tests pass
3. **Archive Reports**: Use `node scripts/generate-report.js archive` to keep historical records
4. **CI Integration**: Use JUnit XML in your CI/CD pipeline
5. **Debugging Failures**: Use the trace viewer in the HTML report

---

## 🚨 Troubleshooting

### "No HTML report found"

- First, run: `npm test`
- Then, run: `npm run test:report`

### Report folder is too large

- Clean up old results: `node scripts/generate-report.js clean`
- Archive before cleaning: `node scripts/generate-report.js archive`

### Can't open report in browser

- Navigate to `playwright-report/` folder manually
- Open `index.html` with your preferred browser

---

## 📞 Next Steps

- ✅ Run your first test: `npm test`
- ✅ View the report: `npm run test:report`
- ✅ Integrate with CI/CD if needed (use `test-results/junit.xml`)