export type MediaProgress = {
  phase: "authorizing" | "uploading" | "verifying";
  percent?: number;
};

export function sendToImageKit(
  url: string,
  form: FormData,
  progress: (status: MediaProgress) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.timeout = 120000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0)
        progress({
          phase: "uploading",
          percent: Math.min(
            100,
            Math.round((event.loaded / event.total) * 100),
          ),
        });
    };
    xhr.onload = () => {
      let result: { fileId?: unknown; errorCode?: unknown } = {};
      try {
        result = JSON.parse(xhr.responseText) ?? {};
      } catch {}
      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        typeof result.fileId === "string"
      ) {
        resolve(result.fileId);
      } else {
        const code =
          typeof result.errorCode === "string" &&
          /^[A-Z0-9_-]{1,60}$/.test(result.errorCode)
            ? " · " + result.errorCode
            : "";
        reject(
          new Error(
            "ImageKit upload rejected (HTTP " +
              xhr.status +
              code +
              "). Check the file type, size or upload permissions.",
          ),
        );
      }
    };
    xhr.onerror = () =>
      reject(
        new Error("Could not reach ImageKit. Check your internet connection."),
      );
    xhr.ontimeout = () =>
      reject(new Error("ImageKit upload timed out. Try again."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    progress({ phase: "uploading" });
    xhr.send(form);
  });
}
