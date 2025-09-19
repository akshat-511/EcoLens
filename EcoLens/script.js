document.addEventListener("DOMContentLoaded", () => {

  let loader = document.querySelector(".loader");

  // fall back gemini api call ----------------------

async function geminiApiFallback(base64ImageData, fileType = "image/jpeg" , msg) {
  const userPrompt =
    "Find the barcode number in this image and return only the barcode number. If there is no barcode, return 'N/A'.";
  const apiKey = "YOUR_API_KEY";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          { text: msg || userPrompt},
          {
            inlineData: {
              mimeType: fileType,
              data: base64ImageData.split(",")[1],
            },
          },
        ],
      },
    ],
  };

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const result = await response.json();
  const candidate = result?.candidates?.[0];

  return candidate?.content?.parts?.[0]?.text?.trim() || "N/A";
}




  async function getProductDetail(code) {

    
    
    
    loader.classList.remove('hidden')
    let product_brand = document.getElementById('product-brand');
    let product_name_ = document.getElementById('product-name');
    let eco_score = document.getElementById('eco-score-value');
    let eco_score_bg = document.getElementById('eco-score');
    let eco_status = document.querySelector('.eco-status');
    let product_ingredient = document.getElementById('product-ingredient');
    let product_consequences = document.getElementById('product-consequences');


    const data = await fetch(`https://world.openfoodfacts.org/api/v0/product/${code}.json`)


    const jsonData = await data.json();

    if (jsonData.status === 1) {
      const product = jsonData.product;

      let ingredientDetail = '';


      const {brands , product_name , ecoscore_score , quantity} = product;

      const {carbohydrates , energy , fat , sodium , sugars , proteins} = product.nutriments;


      if(carbohydrates || carbohydrates == 0){
        ingredientDetail += `Carbohydrates: ${carbohydrates} ,`;
      }

      if(proteins || proteins == 0){
        ingredientDetail += ` Proteins: ${proteins} , `
      }

      if(fat || fat == 0){
        ingredientDetail += `Fat : ${fat} , `
      }

      if(energy){
        ingredientDetail += ` Energy : ${energy} `
      }

      if(sugars){
        ingredientDetail += `, Sugar : ${sugars}`;
      }

      product_brand.innerHTML = brands;
      product_name_.innerHTML = product_name;

      if(ecoscore_score){
        eco_score.innerHTML= ecoscore_score;

        console.log(`Eco score value is : ${eco_score.innerHTML}`)

        if(eco_score.innerHTML >= 0 && eco_score.innerHTML <= 35){
          product_consequences.innerHTML = `<strong>Consequences: </strong> Not suggest to consume frequently`
          eco_score_bg.classList.add('bg-red-400');
          eco_score_bg.classList.add('text-white-30/100');
          eco_status.innerHTML = `Not eco friendly`
          eco_status.classList.add('text-red-600')

        }

        else if(eco_score.innerHTML >= 35 && eco_score.innerHTML <= 55){
          product_consequences.innerHTML = `<strong>Consequences: </strong> Okay but not too good to consume weekly!`
          eco_score_bg.classList.add('bg-yellow-400');
          eco_score_bg.classList.add('text-gray-600');
          eco_status.innerHTML = `Moderately eco-friendly`
          eco_status.classList.add('text-yellow-400')
        }

        else if(eco_score.innerHTML >= 55 && eco_score.innerHTML <= 85){
          product_consequences.innerHTML = `<strong>Consequences: </strong> Considered to be healthy.`

          eco_score_bg.classList.add('bg-green-100');
          eco_score_bg.classList.add('text-green-700');
          eco_status.innerHTML = `Moderately eco-friendly`
          eco_status.classList.add('text-yellow-400')
        }

        else{
          product_consequences.innerHTML = `<strong>Consequences: </strong> Healthy!, can be consumed frequently`

          eco_score_bg.classList.add('bg-green-200');
          eco_score_bg.classList.add('text-green-800');
          eco_status.innerHTML = `Eco-friendly`

        }
      }
      else{
        eco_score.innerHTML = `not available !`;
        product_consequences.innerHTML = `<strong>Consequences: </strong> Sorry! without eco-score i can't tell you about its consequences`

        eco_score_bg.classList.add('bg-yellow-400');
        eco_score_bg.classList.add('text-gray-700');

      }

      product_ingredient.innerHTML = `<strong>Ingredient: </strong>${ingredientDetail}`;


      loader.classList.add('hidden')

    }
    else {
      alert("Product is not find")
       loader.classList.add('hidden')
    }
  }




  const barcodeEnter = document.getElementById('barcodeEnterBtn');
  const barcodeInput = document.getElementById('barcodeInput');

  barcodeEnter.addEventListener('click', () => {
    barcodeInput.classList.remove('hidden');
    barcodeEnter.innerHTML = 'Scan';
    barcodeEnter.classList.add('ManualScan');


    document.querySelector('.ManualScan').addEventListener('click', () => {
      const barCodeVal = barcodeInput.value
      console.log(barCodeVal)
      if (barCodeVal.length > 0) {
        barcodeInput.classList.add('hidden');
        barcodeEnter.classList.remove('ManualScan');
        barcodeEnter.innerHTML = 'Enter barcode';
        barcodeInput.value = '';

        // alert(`Do you to send query this ${barCodeVal}`)
        getProductDetail(barCodeVal);


      }
    })
  });




  const scanBtn = document.getElementById("scanBtn");
  const cameraPreview = document.getElementById("cameraPreview");

  const scanProduct = document.querySelector('.scanProduct');

  scanBtn.addEventListener("click", () => {
    // ensure camera preview area is visible
    
    cameraPreview.classList.remove("hidden");

    scanProduct.classList.add('hidden');

    Quagga.init({
      inputStream: {
        type: "LiveStream",
        target: cameraPreview,  // Quagga will inject a <video> inside here
        constraints: {
          facingMode: "environment", // back camera
          width: 640,
          height: 480
        }
      },
      decoder: {
        readers: ["ean_reader", "upc_reader", "code_128_reader"] // grocery barcodes
      }
    }, (err) => {
      if (err) {
        console.error(err);
        alert("Camera not accessible!");
        cameraPreview.classList.add("hidden");
        scanProduct.classList.remove('hidden')
        return;
      }
      Quagga.start();
      console.log("Barcode scanning started...");
    });

    Quagga.onDetected((data) => {
      const code = data.codeResult.code;
      console.log("Barcode detected:", code);

      getProductDetail(code);

      // alert(`Detected Barcode: ${code}`);

      Quagga.stop();
      cameraPreview.classList.add("hidden"); // hide video after detection

      scanProduct.classList.remove('hidden')
    });
  });




  const uploadArea = document.getElementById("uploadArea");
  const uploadInput = document.getElementById("uploadInput");
  const preview = document.getElementById("preview");
  const uploadImage = document.querySelector(".uploadImage")

  // 1️⃣ Clicking area opens file dialog
  uploadArea.addEventListener("click", () => {
    uploadInput.click();
  });

  // 2️⃣ When file is selected
  uploadInput.addEventListener("change", (e) => {
    handleFile(e.target.files[0]);
  });

  // 3️⃣ Drag & Drop
  uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.classList.add("bg-green-50"); // highlight
  });

  uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("bg-green-50");
  });

  uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.classList.remove("bg-green-50");

    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  // 4️⃣ Function to handle file + preview
  function handleFile(file) {
  if (!file.type.startsWith("image/")) {
    alert("Please upload an image file");
    return;
  }

  const reader = new FileReader();
  reader.onload = async (e) => {
    preview.innerHTML = `<img src="${e.target.result}" class="max-w-xs mx-auto rounded-lg shadow-md">`;

    // Try decoding barcode locally
    Quagga.decodeSingle(
      {
        src: e.target.result,
        decoder: {
          readers: ["ean_reader", "upc_reader", "code_128_reader"],
        },
      },
      async function (result) {
        if (result && result.codeResult) {
          const barcode = result.codeResult.code;
          console.log("✅ Quagga detected:", barcode);

          const product = await getProductDetail(barcode);
          console.log("Product details:", product);
        } else {
          console.log("❌ Quagga failed, calling Gemini...");

          const barcodeInfo = await geminiApiFallback(e.target.result);

          if (barcodeInfo && barcodeInfo !== "N/A") {
            console.log("✅ Gemini detected:", barcodeInfo);

            const product = await getProductDetail(barcodeInfo);
            console.log("Product details:", product);
          } else {
            console.log("❌ No barcode found in image.");
          }

          // Clear preview if no barcode
          preview.innerHTML = "";
        }
      }
    );
  };

  reader.readAsDataURL(file);
}



});
