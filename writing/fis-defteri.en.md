# Fiş Defteri · From a receipt to a monthly expense

A sample receipt shows milk at TRY 32.50 and bread at TRY 15.00. The bill comes to TRY 47.50. To answer “How much did I spend on milk this month?” I needed to keep the individual prices as well as the purchase.

## Reading the photo

I resize the selected image in the browser. Tesseract.js uses Turkish language data to read the printed text. This is optical character recognition, or OCR. It runs on the device. Only when the owner chooses to keep the photo does the app upload a resized copy.

I split the text into lines, pairing each product with the price at the end of its line. Discounts reduce the total. I skip tax, subtotal and payment lines to avoid counting a purchase twice.

## Catching a one-lira error

If the scanner reads the milk as TRY 31.50, the items add up to TRY 46.50. I show the difference from the printed TRY 47.50. When a receipt total is available, the app blocks saving until the two totals agree. The user can enter a missing total manually. All calculations use whole kuruş, the smallest unit of the Turkish lira.

Two mistakes can cancel out. One price might be a lira too high and another a lira too low. The user can compare the photo with editable lines and must confirm the date, products and prices. The portfolio exercise can also check each price because it uses a known sample.

## Keeping expenses private

I built the interface with React and TypeScript. The Cloudflare Workers API gets the account ID from the ChatGPT session and scopes each query to that account. D1 stores the expenses and items. R2 holds optional photos. If a new expense matches the date, store and amount of another, the app asks whether it represents a separate purchase.

## Testing the flow

In a local browser test, the scanner read both products from a generated receipt image. Changing the printed total to TRY 48 blocked saving. After I corrected it, the receipt and a TRY 1,249.50 electricity bill brought the month to TRY 1,297. A second test account could neither retrieve the photo nor delete the expense.

I tested the scan with one clear example. I have not measured accuracy on faded paper, creases or different store layouts. The app shows the raw text and lets the user correct it.
