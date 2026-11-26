# Testing Document — Hotel Management System

**Project:** Grand Stay — Hotel Management System
**Test type:** Manual functional testing
**Environment:** macOS, Node.js 26, MySQL, Google Chrome
**Result:** 32 / 32 test cases passed

## Test Case Table

| Test ID | Test Scenario | Input | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Admin login with valid credentials | `admin` / `admin123` | Login succeeds, token returned, dashboard opens | Dashboard opened with live statistics | Passed |
| TC-02 | Admin login with wrong password | `admin` / `wrong` | Error "Invalid username or password" | Error message shown, login blocked | Passed |
| TC-03 | Access protected page without token | Open `/api/rooms` with no header | HTTP 401 "Please log in first" | HTTP 401 returned | Passed |
| TC-04 | Logout invalidates token | Click Logout, reuse old token | HTTP 401 "Session expired" | Old token rejected | Passed |
| TC-05 | Dashboard statistics accuracy | Load dashboard | Counts match MySQL data (10 rooms, 5 customers, 6 reservations, ₹36,000 revenue) | Values matched the database | Passed |
| TC-06 | Add a new room | Room 201, Deluxe, ₹4200, capacity 3 | Room created with ID 11 | Room created successfully | Passed |
| TC-07 | Add room with duplicate room number | Room number 201 again | Error "room number already exists" | Duplicate blocked | Passed |
| TC-08 | Add room with invalid price/capacity | Price `-100`, capacity `0` | Validation error | Request rejected | Passed |
| TC-09 | Edit room details | Change price to ₹4500 | Room updated | Price updated | Passed |
| TC-10 | Delete a room with no bookings | Create room 202, then delete | Room deleted | Room deleted | Passed |
| TC-11 | Delete a room with booking history | Delete room 201 after a reservation | Error explaining reservation records | Deletion blocked | Passed |
| TC-12 | Search and filter rooms | Search `201`, type `Deluxe`, status `Available` | Only matching rooms returned | 1 matching room returned | Passed |
| TC-13 | Add a new customer | Name, email, phone, address | Customer created | Customer created with ID 6 | Passed |
| TC-14 | Add customer with duplicate email | Same email again | Error "email already exists" | Duplicate blocked | Passed |
| TC-15 | Edit customer details | Change name and address | Customer updated | Record updated | Passed |
| TC-16 | Delete customer without reservations | Create a customer, delete immediately | Customer deleted | Customer deleted | Passed |
| TC-17 | Delete customer with reservation history | Delete a customer who has bookings | Error explaining reservation records | Deletion blocked | Passed |
| TC-18 | Create reservation with automatic total | Room ₹4500, 2027-01-10 to 2027-01-13 | 3 nights, total ₹13,500 | Total calculated as ₹13,500 | Passed |
| TC-19 | Prevent double booking | Same room, 2027-01-12 to 2027-01-14 | Error "already booked for the selected dates" | Overlap rejected with HTTP 409 | Passed |
| TC-20 | Reject invalid date range | Check-out before check-in | Error "Check-out date must be after check-in date" | Request rejected | Passed |
| TC-21 | Check in a confirmed reservation | Click Check In | Status becomes Checked-In, room becomes Occupied | Status and room updated | Passed |
| TC-22 | Check out a checked-in reservation | Click Check Out | Status becomes Checked-Out, room becomes Available | Status and room updated | Passed |
| TC-23 | Check in a non-confirmed reservation | Try check-in on checked-out booking | Error "Only confirmed reservations can be checked in" | Action blocked | Passed |
| TC-24 | Cancel a confirmed reservation | Click Cancel and confirm | Status becomes Cancelled | Reservation cancelled | Passed |
| TC-25 | Record a part payment | ₹5,000 of ₹13,500 via UPI | Payment saved, pending ₹8,500 | Payment saved, pending ₹8,500 | Passed |
| TC-26 | Prevent overpayment | Pay ₹10,000 when ₹8,500 pending | Error "Amount exceeds pending balance" | Overpayment blocked | Passed |
| TC-27 | Generate printable receipt | Open receipt, click Print | Printable receipt preview | Receipt rendered and print dialog opened | Passed |
| TC-28 | Add, edit and delete staff | New staff, change role/salary, delete | Each operation succeeds | All three operations succeeded | Passed |
| TC-29 | Duplicate staff email | Add staff with existing email | Error "email already exists" | Duplicate blocked | Passed |
| TC-30 | Missing required form fields | Submit empty room/customer form | Browser/backend validation error | Form blocked, no record created | Passed |
| TC-31 | Search customers and staff | Search by name, email or role | Only matching rows shown | Filtering worked | Passed |
| TC-32 | Responsive layout | Resize to mobile width | Sidebar collapses, tables scroll, forms stack | Layout adapted correctly | Passed |

## Module Summary

| Module | Cases | Passed | Failed |
|---|---|---|---|
| Authentication | TC-01 to TC-04 | 4 | 0 |
| Dashboard | TC-05 | 1 | 0 |
| Rooms | TC-06 to TC-12 | 7 | 0 |
| Customers | TC-13 to TC-17, TC-31 | 6 | 0 |
| Reservations | TC-18 to TC-20, TC-24 | 4 | 0 |
| Check-in / Check-out | TC-21 to TC-23 | 3 | 0 |
| Payments | TC-25 to TC-27 | 3 | 0 |
| Staff | TC-28, TC-29 | 2 | 0 |
| Validation / UI | TC-30, TC-32 | 2 | 0 |
| **Total** | | **32** | **0** |

## Notes

- Backend tests were executed with `curl` against the running Express API and confirmed with MySQL queries.
- UI tests were executed in Google Chrome at 1440 × 900 and at a mobile viewport.
- Screenshots for every module are stored in `documentation/screenshots/`.
