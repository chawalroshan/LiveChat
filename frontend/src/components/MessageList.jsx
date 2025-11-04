import classNames from "classnames";

const MessageList = ({ messages, userId }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
      {messages.length === 0 && (
        <p className="text-center text-gray-400">No messages yet...</p>
      )}

      {messages.map((msg) => {
        const isOwnMessage = msg.sender?._id === userId;
        return (
          <div
            key={msg._id || Math.random()}
            className={classNames("mb-2 flex", {
              "justify-end": isOwnMessage,
              "justify-start": !isOwnMessage,
            })}
          >
            <div
              className={classNames(
                "p-2 rounded-lg max-w-[75%]",
                isOwnMessage
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-900"
              )}
            >
              {!isOwnMessage && (
                <p className="text-xs font-semibold text-gray-600 mb-1">
                  {msg.sender?.name || "Anonymous"}
                </p>
              )}
              <p>{msg.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MessageList;
