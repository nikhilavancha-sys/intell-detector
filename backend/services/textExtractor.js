const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts text from a given file buffer based on its mimetype.
 * @param {Object} file - The file object from multer (contains path, mimetype)
 * @returns {Promise<string>} The extracted text
 */
async function extractText(file) {
  const filePath = file.path;
  const mimeType = file.mimetype;

  try {
    if (mimeType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      mimeType === 'application/msword'
    ) {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } else if (mimeType === 'text/plain') {
      return fs.readFileSync(filePath, 'utf8');
    } else {
      throw new Error(`Unsupported file type: ${mimeType}`);
    }
  } catch (error) {
    throw new Error(`Text extraction failed: ${error.message}`);
  } finally {
    // Optionally delete the temporary file after extraction to save space
    // fs.unlinkSync(filePath); // Commented out for debugging purposes if needed
  }
}

/**
 * Basic tokenizer for cleaning text before algorithm processing
 * Removes punctuation, converts to lowercase, splits by whitespace
 */
function cleanAndTokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]|_/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ");
}

module.exports = {
  extractText,
  cleanAndTokenize
};
