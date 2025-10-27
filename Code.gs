// --- CONFIGURATION ---

// 1. Spreadsheet ID (Find this in the URL of your Google Sheet)
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

// 2. Name of the sheet containing the options (e.g., 'Data', 'Choices')
const SHEET_NAME = 'OptionsList';

// 3. Name of the question in your Google Form to be updated (must match exactly)
const FORM_QUESTION_TITLE = 'Select an Item:';

// 4. Google Form ID (Find this in the URL of your Google Form)
const FORM_ID = 'YOUR_FORM_ID_HERE';

// 5. The column letter of the data in the Sheet (e.g., 'A', 'B')
const DATA_COLUMN_LETTER = 'A';

// --- MAIN FUNCTION ---

/**
 * Reads options from a Google Sheet and updates a Dropdown/Multiple-Choice question in a Google Form.
 */
function updateFormOptions() {
  // 1. Access the Spreadsheet and the specific sheet
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    Logger.log('Error: Sheet not found with name ' + SHEET_NAME);
    Browser.msgBox('Error: Sheet not found. Check SHEET_NAME in the script.');
    return;
  }

  // Determine the range to read from (e.g., A2:A)
  // Assumes the first row is a header and data starts from row 2.
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    Logger.log('No data found in the sheet.');
    return;
  }
  
  const rangeNotation = `${DATA_COLUMN_LETTER}2:${DATA_COLUMN_LETTER}${lastRow}`;
  const dataRange = sheet.getRange(rangeNotation);
  
  // Get all values from the designated column and flatten the array
  const optionsRaw = dataRange.getValues();
  
  // Create a clean array of strings, filtering out any empty/null values
  const choices = optionsRaw.map(row => row[0].toString().trim()).filter(String);

  if (choices.length === 0) {
    Logger.log('The sheet contains no usable options.');
    return;
  }

  // 2. Access the Google Form and find the target question
  const form = FormApp.openById(FORM_ID);
  const formItems = form.getItems();
  
  let targetItem = null;

  // Loop through all items to find the one with the matching title
  for (let i = 0; i < formItems.length; i++) {
    const item = formItems[i];
    if (item.getTitle() === FORM_QUESTION_TITLE) {
      targetItem = item;
      break;
    }
  }

  if (!targetItem) {
    Logger.log('Error: Form question not found with title ' + FORM_QUESTION_TITLE);
    Browser.msgBox('Error: Form question not found. Check FORM_QUESTION_TITLE in the script.');
    return;
  }

  // 3. Update the question choices based on its type
  const itemType = targetItem.getType();
  
  try {
    switch (itemType) {
      case FormApp.ItemType.LIST:
        targetItem.asListItem().setChoiceValues(choices);
        Logger.log(`Successfully updated Dropdown question: "${FORM_QUESTION_TITLE}" with ${choices.length} options.`);
        break;
      case FormApp.ItemType.MULTIPLE_CHOICE:
        targetItem.asMultipleChoiceItem().setChoiceValues(choices);
        Logger.log(`Successfully updated Multiple-Choice question: "${FORM_QUESTION_TITLE}" with ${choices.length} options.`);
        break;
      case FormApp.ItemType.CHECKBOX:
        targetItem.asCheckboxItem().setChoiceValues(choices);
        Logger.log(`Successfully updated Checkbox question: "${FORM_QUESTION_TITLE}" with ${choices.length} options.`);
        break;
      default:
        Logger.log(`Question type "${itemType}" for "${FORM_QUESTION_TITLE}" is not supported by this script.`);
        Browser.msgBox(`Question type "${itemType}" is not supported for dynamic updates.`);
    }
  } catch (e) {
    Logger.log('An error occurred during choice update: ' + e.toString());
    Browser.msgBox('An error occurred. Check the log for details.');
  }
}
