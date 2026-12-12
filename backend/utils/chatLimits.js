const MAX_MESSAGE_LENGTH = 4000;
const MAX_STORED_MESSAGES = 100;
const MAX_CONTEXT_MESSAGES = 40;

function trimHistory(messages, limit) {
    return Array.from(messages).slice(-limit);
}

module.exports = {
    MAX_CONTEXT_MESSAGES,
    MAX_MESSAGE_LENGTH,
    MAX_STORED_MESSAGES,
    trimHistory,
};
