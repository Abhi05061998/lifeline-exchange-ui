const toReadableDate = (dateObject) => {
    return (  );
}
 
export default toReadableDate;

/**
 * ডেট অবজেক্টকে সাধারণ YYYY-MM-DD ফরম্যাটে রূপান্তর করার ফাংশন
 * @param {Date} date - জাভাস্ক্রিপ্ট ডেট অবজেক্ট
 * @returns {string} - ফরম্যাট করা ডেট স্ট্রিং
 */
function formatDate(date) {
  // ইনপুটটি সঠিক ডেট অবজেক্ট কিনা তা নিশ্চিত করার ভ্যালিডেশন
  if (!(date instanceof Date) || isNaN(date)) {
    return 'Invalid Date';
  }

  const year = date.getFullYear();
  // মাস ০ থেকে শুরু হয় (Jan = 0), তাই ১ যোগ করতে হবে। padStart দিয়ে একক সংখ্যার আগে ০ বসানো হয়।
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`; 
}

// ব্যবহার করার নিয়ম:
const today = new Date();
console.log(formatDate(today)); // আউটপুট দেখাবে: 2026-11-02 (আজকের তারিখ অনুযায়ী)
