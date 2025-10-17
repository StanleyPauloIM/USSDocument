---
id: integration-examples
title: Integration Examples
sidebar_position: 1
---
# Ola USSD Client - Integration Examples

## Table of Contents

1. [Overview](#overview)
2. [Example 1: Simple Balance Check](#example-1-simple-balance-check)
3. [Example 2: Multi-Step Money Transfer](#example-2-multi-step-money-transfer)
4. [Example 3: Account Creation Flow](#example-3-account-creation-flow)
5. [Example 4: Bill Payment with Confirmation](#example-4-bill-payment-with-confirmation)
6. [Example 5: External API Integration](#example-5-external-api-integration)
7. [Example 6: Language Selection](#example-6-language-selection)
8. [Example 7: PIN Verification](#example-7-pin-verification)
9. [Complete Code Examples](#complete-code-examples)

## Overview

This document provides real-world integration examples showing how to build common USSD workflows using the Ola USSD Client. Each example includes:

- Complete request/response cycles
- Session state changes
- Database updates
- Pseudocode implementations

---

## Example 1: Simple Balance Check

### Use Case
User dials USSD code, navigates to Account menu, checks balance, and exits.

### Complete Flow

#### Request 1: Initial Dial

**User Action**: Dials `*123#`

**Request**:
```http
POST /ussd/callback HTTP/1.1
Content-Type: application/json

{
  "msisdn": "258843123456",
  "session_id": "sess-001",
  "transaction_id": "txn-001",
  "input": ""
}
```

**Processing**:
```
1. getOrCreateSession() -> NOT FOUND
2. Create new session:
   - session_id: "sess-001"
   - current_menu: "main"
   - menu_history: []
   - is_active: true
3. Return main menu
```

**Response**:
```json
{
  "session_id": "sess-001",
  "transaction_id": "txn-001",
  "output": [
    "Welcome to USSD Service",
    "1. Account Information",
    "2. Services",
    "3. Help",
    "0. Exit"
  ],
  "end_session": false
}
```

**Database State**:
```
session_id: "sess-001"
current_menu: "main"
menu_history: "[]"
is_active: true
```

---

#### Request 2: Select Account Information

**User Action**: Types `1` and presses Send

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-001",
  "transaction_id": "txn-002",
  "input": "1"
}
```

**Processing**:
```
1. getOrCreateSession() -> FOUND
2. Load existing session
3. handleMainMenu(input="1")
   - Add "main" to menu_history
   - Set current_menu = "account"
   - Return account menu
4. Save session
```

**Response**:
```json
{
  "session_id": "sess-001",
  "transaction_id": "txn-002",
  "output": [
    "Account Information",
    "1. Check Balance",
    "2. View Profile",
    "0. Back to Main Menu"
  ],
  "end_session": false
}
```

**Database State**:
```
session_id: "sess-001"
current_menu: "account"
menu_history: '["main"]'
is_active: true
user_input: "1"
```

---

#### Request 3: Check Balance

**User Action**: Types `1` and presses Send

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-001",
  "transaction_id": "txn-003",
  "input": "1"
}
```

**Processing**:
```
1. getOrCreateSession() â†’ FOUND
2. Load existing session
3. handleAccountMenu(input="1")
   - Fetch balance for msisdn
   - Build response with balance
   - Set end_session = true
4. Mark session inactive
5. Save session
```

**Response**:
```json
{
  "session_id": "sess-001",
  "transaction_id": "txn-003",
  "output": [
    "Account Balance for 258843123456",
    "Current Balance: $1,234.56",
    "",
    "Thank you for using our service"
  ],
  "end_session": true
}
```

**Database State**:
```
session_id: "sess-001"
current_menu: "account"
menu_history: '["main"]'
is_active: false          <- Changed
user_input: "1"
```

**Session Terminated**: Gateway displays final message and closes session.

---

## Example 2: Multi-Step Money Transfer

### Use Case
User initiates a money transfer by entering amount, recipient number, and confirming the transaction.

### Menu Structure
```
Services -> Transfer Money -> Enter Amount -> Enter Recipient -> Confirm -> Complete
```

### Implementation

#### Step 1: Navigate to Transfer Menu

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-002",
  "transaction_id": "txn-001",
  "input": "2"
}
```

**Response**:
```json
{
  "output": [
    "Services",
    "1. Transfer Money",
    "2. Buy Airtime",
    "3. Pay Bills",
    "0. Back"
  ],
  "end_session": false
}
```

---

#### Step 2: Start Transfer Flow

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-002",
  "transaction_id": "txn-002",
  "input": "1"
}
```

**Processing**:
```
1. handleServicesMenu(input="1")
2. Navigate to transfer_amount menu
3. Initialize transfer object in session_data
```

**Response**:
```json
{
  "output": [
    "Transfer Money",
    "",
    "Enter amount to transfer:",
    "(e.g., 100)"
  ],
  "end_session": false
}
```

**Database State**:
```
current_menu: "transfer_amount"
menu_history: '["main", "services"]'
session_data: '{"transfer": {}}'
```

---

#### Step 3: Enter Amount

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-002",
  "transaction_id": "txn-003",
  "input": "100"
}
```

**Processing**:
```javascript
function handleTransferAmount(session, input) {
  // Validate input
  if (!isNumeric(input) || parseFloat(input) <= 0) {
    return {
      output: ["Invalid amount. Please enter a valid number."],
      end_session: false
    }
  }

  // Check sufficient balance
  balance = getAccountBalance(session.msisdn)
  amount = parseFloat(input)

  if (amount > balance) {
    return {
      output: [
        "Insufficient balance.",
        "Your balance: $" + balance,
        "Press 0 to return to main menu"
      ],
      end_session: true
    }
  }

  // Store amount in session
  sessionData = JSON.parse(session.session_data || "{}")
  sessionData.transfer = { amount: amount }
  session.session_data = JSON.stringify(sessionData)

  // Navigate to recipient entry
  session.current_menu = "transfer_recipient"
  addToHistory(session, "transfer_amount")

  return {
    output: [
      "Transfer $" + amount,
      "",
      "Enter recipient phone number:",
      "(e.g., 258841234567)"
    ],
    end_session: false
  }
}
```

**Response**:
```json
{
  "output": [
    "Transfer $100",
    "",
    "Enter recipient phone number:",
    "(e.g., 258841234567)"
  ],
  "end_session": false
}
```

**Database State**:
```
current_menu: "transfer_recipient"
menu_history: '["main", "services", "transfer_amount"]'
session_data: '{"transfer": {"amount": 100}}'
```

---

#### Step 4: Enter Recipient

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-002",
  "transaction_id": "txn-004",
  "input": "258841234567"
}
```

**Processing**:
```javascript
function handleTransferRecipient(session, input) {
  // Validate phone number format
  if (!/^258\d{9}$/.test(input)) {
    return {
      output: [
        "Invalid phone number.",
        "Must start with 258 and have 12 digits.",
        "",
        "Please try again:"
      ],
      end_session: false
    }
  }

  // Check recipient exists
  recipientExists = checkAccountExists(input)

  if (!recipientExists) {
    return {
      output: [
        "Recipient not found.",
        "Please verify the number and try again."
      ],
      end_session: true
    }
  }

  // Store recipient in session
  sessionData = JSON.parse(session.session_data)
  sessionData.transfer.recipient = input
  session.session_data = JSON.stringify(sessionData)

  // Navigate to confirmation
  session.current_menu = "transfer_confirm"
  addToHistory(session, "transfer_recipient")

  return {
    output: [
      "Confirm Transfer",
      "",
      "From: " + session.msisdn,
      "To: " + input,
      "Amount: $" + sessionData.transfer.amount,
      "",
      "1. Confirm",
      "0. Cancel"
    ],
    end_session: false
  }
}
```

**Response**:
```json
{
  "output": [
    "Confirm Transfer",
    "",
    "From: 258843123456",
    "To: 258841234567",
    "Amount: $100",
    "",
    "1. Confirm",
    "0. Cancel"
  ],
  "end_session": false
}
```

**Database State**:
```
current_menu: "transfer_confirm"
menu_history: '["main", "services", "transfer_amount", "transfer_recipient"]'
session_data: '{"transfer": {"amount": 100, "recipient": "258841234567"}}'
```

---

#### Step 5: Confirm Transfer

**Request**:
```json
{
  "msisdn": "258843123456",
  "session_id": "sess-002",
  "transaction_id": "txn-005",
  "input": "1"
}
```

**Processing**:
```javascript
function handleTransferConfirm(session, input) {
  if (input == "1") {
    // Execute transfer
    sessionData = JSON.parse(session.session_data)
    transfer = sessionData.transfer

    try {
      // Call payment API
      result = executeTransfer({
        from: session.msisdn,
        to: transfer.recipient,
        amount: transfer.amount
      })

      // Log transaction
      logTransaction({
        type: "transfer",
        from: session.msisdn,
        to: transfer.recipient,
        amount: transfer.amount,
        status: "success",
        reference: result.reference
      })

      return {
        output: [
          "Transfer Successful!",
          "",
          "Reference: " + result.reference,
          "Amount: $" + transfer.amount,
          "To: " + transfer.recipient,
          "",
          "Thank you for using our service"
        ],
        end_session: true
      }
    } catch (error) {
      return {
        output: [
          "Transfer Failed",
          "Error: " + error.message,
          "",
          "Please try again later or contact support."
        ],
        end_session: true
      }
    }
  } else if (input == "0") {
    // Cancel transfer
    return {
      output: [
        "Transfer Cancelled",
        "",
        "Press any key to return to main menu"
      ],
      end_session: true
    }
  } else {
    // Invalid input
    return {
      output: [
        "Invalid selection.",
        "",
        "1. Confirm",
        "0. Cancel"
      ],
      end_session: false
    }
  }
}
```

**Response (Success)**:
```json
{
  "output": [
    "Transfer Successful!",
    "",
    "Reference: TXN-20240115-001",
    "Amount: $100",
    "To: 258841234567",
    "",
    "Thank you for using our service"
  ],
  "end_session": true
}
```

**Database State**:
```
current_menu: "transfer_confirm"
is_active: false
session_data: '{"transfer": {"amount": 100, "recipient": "258841234567", "status": "completed"}}'
```

---

## Example 3: Account Creation Flow

### Use Case
New user creates an account by providing name, PIN, and confirmation.

### Implementation

#### Menu Handler

```javascript
function handleRegistration(session, input) {
  // Get registration data
  sessionData = JSON.parse(session.session_data || "{}")
  reg = sessionData.registration || {}

  // Determine current step
  if (!reg.name) {
    // Step 1: Ask for name
    if (input == "") {
      return {
        output: ["Enter your full name:"],
        end_session: false
      }
    } else {
      // Validate and store name
      if (input.length < 3) {
        return {
          output: ["Name too short. Please enter full name:"],
          end_session: false
        }
      }

      reg.name = input
      sessionData.registration = reg
      session.session_data = JSON.stringify(sessionData)

      return {
        output: [
          "Welcome " + input + "!",
          "",
          "Create a 4-digit PIN:"
        ],
        end_session: false
      }
    }
  } else if (!reg.pin) {
    // Step 2: Ask for PIN
    if (!/^\d{4}$/.test(input)) {
      return {
        output: ["Invalid PIN. Must be 4 digits. Try again:"],
        end_session: false
      }
    }

    reg.pin = input
    sessionData.registration = reg
    session.session_data = JSON.stringify(sessionData)

    return {
      output: ["Confirm your PIN:"],
      end_session: false
    }
  } else if (!reg.pin_confirmed) {
    // Step 3: Confirm PIN
    if (input != reg.pin) {
      return {
        output: [
          "PINs do not match.",
          "",
          "Enter your PIN again:"
        ],
        end_session: false
      }
    }

    reg.pin_confirmed = true
    sessionData.registration = reg
    session.session_data = JSON.stringify(sessionData)

    // Create account
    try {
      account = createAccount({
        msisdn: session.msisdn,
        name: reg.name,
        pin: hashPIN(reg.pin)
      })

      return {
        output: [
          "Account Created Successfully!",
          "",
          "Name: " + reg.name,
          "Account: " + account.account_number,
          "",
          "Thank you for registering!"
        ],
        end_session: true
      }
    } catch (error) {
      return {
        output: [
          "Registration failed.",
          "Error: " + error.message,
          "",
          "Please try again later."
        ],
        end_session: true
      }
    }
  }
}
```

### Complete Flow

```
Request 1 (input=""): "Enter your full name:"
Request 2 (input="John Doe"): "Welcome John Doe! Create a 4-digit PIN:"
Request 3 (input="1234"): "Confirm your PIN:"
Request 4 (input="1234"): "Account Created Successfully! ..."
```

---

## Example 4: Bill Payment with Confirmation

### Use Case
User pays a utility bill by entering bill reference and amount.

### Implementation

```javascript
function handleBillPayment(session, input) {
  sessionData = JSON.parse(session.session_data || "{}")
  bill = sessionData.bill_payment || { step: 1 }

  switch(bill.step) {
    case 1:
      // Ask for bill reference
      if (input == "") {
        return {
          output: [
            "Pay Bills",
            "",
            "Enter bill reference number:"
          ],
          end_session: false
        }
      } else {
        // Validate reference
        if (input.length < 5) {
          return {
            output: ["Invalid reference. Try again:"],
            end_session: false
          }
        }

        // Lookup bill
        try {
          billInfo = lookupBill(input)

          bill.reference = input
          bill.company = billInfo.company
          bill.amount = billInfo.amount
          bill.due_date = billInfo.due_date
          bill.step = 2

          sessionData.bill_payment = bill
          session.session_data = JSON.stringify(sessionData)

          return {
            output: [
              "Bill Details",
              "",
              "Company: " + billInfo.company,
              "Reference: " + input,
              "Amount: $" + billInfo.amount,
              "Due: " + billInfo.due_date,
              "",
              "1. Pay Now",
              "0. Cancel"
            ],
            end_session: false
          }
        } catch (error) {
          return {
            output: [
              "Bill not found.",
              "Please check reference and try again."
            ],
            end_session: true
          }
        }
      }

    case 2:
      // Confirm payment
      if (input == "1") {
        // Process payment
        try {
          result = processBillPayment({
            msisdn: session.msisdn,
            reference: bill.reference,
            amount: bill.amount
          })

          return {
            output: [
              "Payment Successful!",
              "",
              "Company: " + bill.company,
              "Amount: $" + bill.amount,
              "Receipt: " + result.receipt,
              "",
              "Thank you!"
            ],
            end_session: true
          }
        } catch (error) {
          return {
            output: [
              "Payment failed.",
              "Error: " + error.message,
              "",
              "Please try again."
            ],
            end_session: true
          }
        }
      } else if (input == "0") {
        return {
          output: ["Payment cancelled."],
          end_session: true
        }
      } else {
        return {
          output: [
            "Invalid selection.",
            "1. Pay Now",
            "0. Cancel"
          ],
          end_session: false
        }
      }
  }
}
```

---

## Example 5: External API Integration

### Use Case
Integrate with external banking API to fetch real account balance.

### Implementation

```javascript
// API Client Module
class BankingAPI {
  constructor(apiKey, baseURL) {
    this.apiKey = apiKey
    this.baseURL = baseURL
  }

  async getBalance(msisdn) {
    try {
      response = await httpClient.get(
        this.baseURL + "/accounts/balance",
        {
          headers: {
            "Authorization": "Bearer " + this.apiKey,
            "Content-Type": "application/json"
          },
          params: {
            phone: msisdn
          }
        }
      )

      if (response.status == 200) {
        return response.data.balance
      } else {
        throw new Error("API returned status " + response.status)
      }
    } catch (error) {
      console.error("Balance API error:", error)
      throw error
    }
  }

  async getTransactionHistory(msisdn, limit = 5) {
    try {
      response = await httpClient.get(
        this.baseURL + "/accounts/transactions",
        {
          headers: {
            "Authorization": "Bearer " + this.apiKey
          },
          params: {
            phone: msisdn,
            limit: limit
          }
        }
      )

      return response.data.transactions
    } catch (error) {
      console.error("Transactions API error:", error)
      throw error
    }
  }
}

// Usage in Menu Handler
function handleCheckBalance(session, input) {
  try {
    // Initialize API client
    api = new BankingAPI(
      process.env.BANK_API_KEY,
      process.env.BANK_API_URL
    )

    // Fetch balance with timeout
    balance = await api.getBalance(session.msisdn).timeout(5000)

    return {
      output: [
        "Account Balance",
        "",
        "Balance: $" + balance.toFixed(2),
        "As of: " + new Date().toISOString(),
        "",
        "Thank you!"
      ],
      end_session: true
    }
  } catch (error) {
    // Handle API errors gracefully
    console.error("Balance check failed:", error)

    return {
      output: [
        "Unable to retrieve balance.",
        "Please try again later.",
        "",
        "If problem persists, contact support."
      ],
      end_session: true
    }
  }
}

// With retry logic
function handleCheckBalanceWithRetry(session, input) {
  const MAX_RETRIES = 3
  const RETRY_DELAY = 1000 // ms

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      api = new BankingAPI(
        process.env.BANK_API_KEY,
        process.env.BANK_API_URL
      )

      balance = await api.getBalance(session.msisdn)

      return {
        output: [
          "Account Balance",
          "Balance: $" + balance.toFixed(2),
          "",
          "Thank you!"
        ],
        end_session: true
      }
    } catch (error) {
      console.error("Attempt " + attempt + " failed:", error)

      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY * attempt)
        continue
      }

      // All retries failed
      return {
        output: [
          "Service temporarily unavailable.",
          "Please try again later."
        ],
        end_session: true
      }
    }
  }
}
```

---

## Example 6: Language Selection

### Use Case
Allow users to select their preferred language and use it throughout the session.

### Implementation

```javascript
// Language definitions
const LANGUAGES = {
  en: {
    main_menu: {
      title: "Welcome to USSD Service",
      account: "1. Account Information",
      services: "2. Services",
      help: "3. Help",
      settings: "4. Settings",
      exit: "0. Exit"
    },
    account_menu: {
      title: "Account Information",
      balance: "1. Check Balance",
      profile: "2. View Profile",
      back: "0. Back"
    },
    messages: {
      invalid: "Invalid selection. Please try again.",
      thank_you: "Thank you for using our service"
    }
  },
  pt: {
    main_menu: {
      title: "Bem-vindo ao ServiÃ§o USSD",
      account: "1. InformaÃ§Ãµes da Conta",
      services: "2. ServiÃ§os",
      help: "3. Ajuda",
      settings: "4. ConfiguraÃ§Ãµes",
      exit: "0. Sair"
    },
    account_menu: {
      title: "InformaÃ§Ãµes da Conta",
      balance: "1. Verificar Saldo",
      profile: "2. Ver Perfil",
      back: "0. Voltar"
    },
    messages: {
      invalid: "SeleÃ§Ã£o invÃ¡lida. Por favor, tente novamente.",
      thank_you: "Obrigado por usar nosso serviÃ§o"
    }
  }
}

// Get user's language from session
function getUserLanguage(session) {
  sessionData = JSON.parse(session.session_data || "{}")
  return sessionData.language || "en"
}

// Set user's language in session
function setUserLanguage(session, language) {
  sessionData = JSON.parse(session.session_data || "{}")
  sessionData.language = language
  session.session_data = JSON.stringify(sessionData)
}

// Get translated text
function getText(language, key) {
  keys = key.split(".")
  text = LANGUAGES[language] || LANGUAGES["en"]

  for (k of keys) {
    text = text[k]
    if (!text) return key // Fallback to key if not found
  }

  return text
}

// Main menu handler with language support
function handleMainMenu(session, input) {
  lang = getUserLanguage(session)
  strings = LANGUAGES[lang].main_menu

  if (input == "") {
    return {
      output: [
        strings.title,
        strings.account,
        strings.services,
        strings.help,
        strings.settings,
        strings.exit
      ],
      end_session: false
    }
  }

  // Handle input...
}

// Language selection menu
function handleLanguageMenu(session, input) {
  if (input == "") {
    return {
      output: [
        "Select Language / Selecione o Idioma",
        "1. English",
        "2. PortuguÃªs",
        "3. FranÃ§ais",
        "0. Back"
      ],
      end_session: false
    }
  }

  switch(input) {
    case "1":
      setUserLanguage(session, "en")
      session.current_menu = "main"
      return {
        output: getMainMenu(session, "en"),
        end_session: false
      }

    case "2":
      setUserLanguage(session, "pt")
      session.current_menu = "main"
      return {
        output: getMainMenu(session, "pt"),
        end_session: false
      }

    case "3":
      setUserLanguage(session, "fr")
      session.current_menu = "main"
      return {
        output: getMainMenu(session, "fr"),
        end_session: false
      }

    case "0":
      session.current_menu = "main"
      return {
        output: getMainMenu(session, getUserLanguage(session)),
        end_session: false
      }

    default:
      return {
        output: [
          "Invalid / InvÃ¡lido / Invalide",
          "",
          "1. English",
          "2. PortuguÃªs",
          "3. FranÃ§ais"
        ],
        end_session: false
      }
  }
}
```

---

## Example 7: PIN Verification

### Use Case
Require PIN verification before allowing sensitive operations like transfers.

### Implementation

```javascript
// Check if current session is authenticated
function isAuthenticated(session) {
  sessionData = JSON.parse(session.session_data || "{}")
  return sessionData.authenticated === true
}

// Require authentication middleware
function requireAuth(session, handler) {
  if (!isAuthenticated(session)) {
    // Redirect to PIN entry
    session.current_menu = "auth_pin"
    return {
      output: [
        "Authentication Required",
        "",
        "Enter your 4-digit PIN:"
      ],
      end_session: false
    }
  }

  // Already authenticated, proceed
  return handler(session)
}

// PIN verification handler
function handlePINVerification(session, input) {
  sessionData = JSON.parse(session.session_data || "{}")
  attempts = sessionData.pin_attempts || 0

  // Check attempt limit
  if (attempts >= 3) {
    return {
      output: [
        "Account Locked",
        "",
        "Too many failed attempts.",
        "Please contact support to unlock."
      ],
      end_session: true
    }
  }

  // Validate PIN format
  if (!/^\d{4}$/.test(input)) {
    return {
      output: [
        "Invalid PIN format.",
        "Must be 4 digits.",
        "",
        "Try again:"
      ],
      end_session: false
    }
  }

  // Verify PIN
  try {
    isValid = verifyPIN(session.msisdn, input)

    if (isValid) {
      // Authentication successful
      sessionData.authenticated = true
      sessionData.pin_attempts = 0
      session.session_data = JSON.stringify(sessionData)

      // Redirect to originally requested menu
      targetMenu = sessionData.target_menu || "main"
      session.current_menu = targetMenu

      return getMenuHandler(targetMenu)(session, "")
    } else {
      // Incorrect PIN
      attempts++
      sessionData.pin_attempts = attempts
      session.session_data = JSON.stringify(sessionData)

      return {
        output: [
          "Incorrect PIN.",
          "",
          "Attempts remaining: " + (3 - attempts),
          "",
          "Try again:"
        ],
        end_session: false
      }
    }
  } catch (error) {
    console.error("PIN verification error:", error)

    return {
      output: [
        "Authentication service unavailable.",
        "Please try again later."
      ],
      end_session: true
    }
  }
}

// Usage in transfer handler
function handleTransferMoney(session, input) {
  // Check authentication
  if (!isAuthenticated(session)) {
    // Save target menu for after authentication
    sessionData = JSON.parse(session.session_data || "{}")
    sessionData.target_menu = "transfer_money"
    session.session_data = JSON.stringify(sessionData)

    // Redirect to PIN entry
    session.current_menu = "auth_pin"
    return {
      output: [
        "Authentication Required",
        "",
        "Enter your 4-digit PIN:"
      ],
      end_session: false
    }
  }

  // Authenticated, proceed with transfer
  return handleTransferFlow(session, input)
}
```

---

## Complete Code Examples

### Full Menu Service (Pseudocode)

```javascript
class MenuService {
  constructor(database) {
    this.db = database
  }

  async processInput(request) {
    // 1. Get or create session
    session = await this.getOrCreateSession(request)

    // 2. Handle empty input (initial request)
    if (request.input == "" || session.current_menu == "main") {
      response = this.getMainMenu(session)
      response.session_id = request.session_id
      response.transaction_id = request.transaction_id
      return response
    }

    // 3. Route to appropriate handler
    response = await this.handleMenuNavigation(session, request.input)

    // 4. Update session
    session.user_input = request.input
    session.transaction_id = request.transaction_id
    await this.saveSession(session)

    // 5. Mark inactive if session ended
    if (response.end_session) {
      await this.markSessionInactive(session)
    }

    // 6. Set response IDs
    response.session_id = request.session_id
    response.transaction_id = request.transaction_id

    return response
  }

  async getOrCreateSession(request) {
    // Query database
    session = await this.db.query(
      "SELECT * FROM ussd_sessions WHERE session_id = ? AND is_active = true",
      [request.session_id]
    )

    if (session) {
      // Update transaction ID
      session.transaction_id = request.transaction_id
      return session
    }

    // Create new session
    newSession = {
      session_id: request.session_id,
      transaction_id: request.transaction_id,
      msisdn: request.msisdn,
      current_menu: "main",
      menu_history: "[]",
      session_data: "{}",
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    }

    await this.db.insert("ussd_sessions", newSession)

    return newSession
  }

  async saveSession(session) {
    session.updated_at = new Date()

    await this.db.update(
      "ussd_sessions",
      session,
      { session_id: session.session_id }
    )
  }

  async markSessionInactive(session) {
    await this.db.update(
      "ussd_sessions",
      { is_active: false },
      { session_id: session.session_id }
    )
  }

  getMainMenu(session) {
    return {
      output: [
        "Welcome to USSD Service",
        "1. Account Information",
        "2. Services",
        "3. Help",
        "0. Exit"
      ],
      end_session: false
    }
  }

  async handleMenuNavigation(session, input) {
    switch(session.current_menu) {
      case "main":
        return this.handleMainMenu(session, input)

      case "account":
        return this.handleAccountMenu(session, input)

      case "services":
        return this.handleServicesMenu(session, input)

      case "help":
        return this.handleHelpMenu(session, input)

      default:
        // Unknown menu, reset to main
        session.current_menu = "main"
        return this.getMainMenu(session)
    }
  }

  handleMainMenu(session, input) {
    switch(input) {
      case "1":
        this.addToHistory(session, "main")
        session.current_menu = "account"
        return {
          output: [
            "Account Information",
            "1. Check Balance",
            "2. View Profile",
            "0. Back"
          ],
          end_session: false
        }

      case "2":
        this.addToHistory(session, "main")
        session.current_menu = "services"
        return {
          output: [
            "Services",
            "1. Transfer Money",
            "2. Buy Airtime",
            "3. Pay Bills",
            "0. Back"
          ],
          end_session: false
        }

      case "3":
        this.addToHistory(session, "main")
        session.current_menu = "help"
        return {
          output: [
            "Help & Support",
            "Call: 1234",
            "Email: support@example.com",
            "",
            "0. Back"
          ],
          end_session: false
        }

      case "0":
        return {
          output: ["Thank you for using our service"],
          end_session: true
        }

      default:
        return {
          output: [
            "Invalid selection. Please try again.",
            "",
            ...this.getMainMenu(session).output
          ],
          end_session: false
        }
    }
  }

  async handleAccountMenu(session, input) {
    switch(input) {
      case "1":
        // Check balance
        balance = await this.getAccountBalance(session.msisdn)
        return {
          output: [
            "Account Balance",
            "Balance: $" + balance.toFixed(2),
            "",
            "Thank you!"
          ],
          end_session: true
        }

      case "2":
        // View profile
        profile = await this.getUserProfile(session.msisdn)
        return {
          output: [
            "User Profile",
            "Name: " + profile.name,
            "Account: " + profile.account_number,
            "",
            "Thank you!"
          ],
          end_session: true
        }

      case "0":
        // Back to main
        this.popFromHistory(session)
        session.current_menu = "main"
        return this.getMainMenu(session)

      default:
        return {
          output: [
            "Invalid selection.",
            "",
            "Account Information",
            "1. Check Balance",
            "2. View Profile",
            "0. Back"
          ],
          end_session: false
        }
    }
  }

  addToHistory(session, menu) {
    history = JSON.parse(session.menu_history || "[]")
    history.push(menu)
    session.menu_history = JSON.stringify(history)
  }

  popFromHistory(session) {
    history = JSON.parse(session.menu_history || "[]")
    if (history.length > 0) {
      history.pop()
    }
    session.menu_history = JSON.stringify(history)
  }

  async getAccountBalance(msisdn) {
    // Implementation: call API or query database
    return 1234.56
  }

  async getUserProfile(msisdn) {
    // Implementation: call API or query database
    return {
      name: "John Doe",
      account_number: "12345678"
    }
  }
}
```

---

## Next Steps

- Review **[API Reference](../reference/api-reference)** for endpoint details
- Study **[Session Management](../guides/session-management)** for state handling
- Read **[Menu Navigation](../guides/menu-navigation)** for customization guide
- Check **[Integration Guide](../guides/integration-guide)** for setup instructions

