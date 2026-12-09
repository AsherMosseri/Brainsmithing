// Prints a PDF's text with macOS PDFKit (no installs): swift scripts/pdf-text.swift file.pdf
import Foundation
import PDFKit

guard CommandLine.arguments.count == 2, let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1])) else {
  FileHandle.standardError.write("usage: swift scripts/pdf-text.swift file.pdf (and the file must open as a PDF)\n".data(using: .utf8)!)
  exit(2)
}
print(doc.string ?? "")
