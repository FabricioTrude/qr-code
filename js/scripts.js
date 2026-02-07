const container = document.querySelector(".container")
const qrCodeBtn = document.querySelector("#qr-form button")

const qrCodeInput = document.querySelector("#qr-form input")

const qrCodeImg = document.querySelector("#qr-code img")
const qrCodeUrl = document.querySelector("#qr-code")
const copyBtn = document.querySelector("#copy-btn")
const downloadPngBtn = document.querySelector("#download-png-btn")
const downloadPdfBtn = document.querySelector("#download-pdf-btn")

function setActionState(isEnabled) {
    copyBtn.disabled = !isEnabled
    downloadPngBtn.disabled = !isEnabled
    downloadPdfBtn.disabled = !isEnabled
}

async function getQrBlob() {
    const response = await fetch(qrCodeImg.src)
    if (!response.ok) {
        throw new Error("Failed to load QR image")
    }
    return response.blob()
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
    })
}

// Eventos
function generateQrCode() {
    const qrCodeInputValue = qrCodeInput.value;
    if(!qrCodeInputValue) return;
    console.log(qrCodeInputValue)

    qrCodeBtn.innerHTML = "Generating Code..."
    setActionState(false)
    
    qrCodeImg.onload = () => {
        container.classList.add("active")
        qrCodeBtn.innerHTML = "Press to generate another code!"
        setActionState(true)
    }

    qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${qrCodeInputValue}`
    qrCodeUrl.href = qrCodeInputValue

}

// Apertar o botÃ£o
qrCodeBtn.addEventListener("click", () => {
    generateQrCode();
})
// Apertar enter
qrCodeInput.addEventListener("keydown", (e) =>{
    if (e.code === "Enter" || e.code === "NumpadEnter") {
        generateQrCode();
    }
})
// Limpar barra de texto
qrCodeInput.addEventListener("keyup", () => {
    if (!qrCodeInput.value){
        container.classList.remove("active")
        qrCodeBtn.innerText = "Gerar QR Code"
        setActionState(false)
    }
})

copyBtn.addEventListener("click", async () => {
    try {
        const qrBlob = await getQrBlob()
        if (navigator.clipboard && window.ClipboardItem) {
            const item = new ClipboardItem({ [qrBlob.type]: qrBlob })
            await navigator.clipboard.write([item])
            copyBtn.innerText = "Copied!"
        } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(qrCodeImg.src)
            copyBtn.innerText = "Link Copied!"
        } else {
            copyBtn.innerText = "No Support."
        }
    } catch (error) {
        copyBtn.innerText = "Fail to Copy"
    }

    setTimeout(() => {
        copyBtn.innerText = "Copy QR"
    }, 1500)
})

downloadPngBtn.addEventListener("click", async () => {
    try {
        const qrBlob = await getQrBlob()
        const objectUrl = URL.createObjectURL(qrBlob)
        const link = document.createElement("a")
        link.href = objectUrl
        link.download = "qrcode.png"
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(objectUrl)
    } catch (error) {
        downloadPngBtn.innerText = "Fail to Download"
        setTimeout(() => {
            downloadPngBtn.innerText = "Download PNG"
        }, 1500)
    }
})

downloadPdfBtn.addEventListener("click", async () => {
    try {
        const qrBlob = await getQrBlob()
        const dataUrl = await blobToDataUrl(qrBlob)
        const jsPdfModule = window.jspdf

        if (!jsPdfModule || !jsPdfModule.jsPDF) {
            downloadPdfBtn.innerText = "Fail to Download"
            setTimeout(() => {
                downloadPdfBtn.innerText = "Download PDF"
            }, 1500)
            return
        }

        const pdf = new jsPdfModule.jsPDF({
            orientation: "portrait",
            unit: "pt",
            format: "a4",
        })

        const pageWidth = pdf.internal.pageSize.getWidth()
        const pageHeight = pdf.internal.pageSize.getHeight()
        const maxSize = Math.min(pageWidth - 80, pageHeight - 80)
        const imgWidth = qrCodeImg.naturalWidth || 150
        const imgHeight = qrCodeImg.naturalHeight || 150
        let drawWidth = maxSize
        let drawHeight = (imgHeight / imgWidth) * drawWidth

        if (drawHeight > maxSize) {
            drawHeight = maxSize
            drawWidth = (imgWidth / imgHeight) * drawHeight
        }

        const x = (pageWidth - drawWidth) / 2
        const y = (pageHeight - drawHeight) / 2

        pdf.addImage(dataUrl, "PNG", x, y, drawWidth, drawHeight)
        pdf.save("qrcode.pdf")
    } catch (error) {
        downloadPdfBtn.innerText = "Fail on PDF"
        setTimeout(() => {
            downloadPdfBtn.innerText = "Download PDF"
        }, 1500)
    }
})
