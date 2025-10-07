//JS
var apiUrl =
  "https://api.taboola.com/1.2/json/apitestaccount/recommendations.get?app.type=web&app.apikey=7be65fc78e52c11727793f68b06d782cff9ede3c&source.id=%2Fdigiday-publishing-summit%2F&source.url=https%3A%2F%2Fblog.taboola.com%2Fdigiday-publishing-summit%2F&source.type=text&placement.organic-type=mix&placement.visible=true&placement.available=true&placement.rec-count=6&placement.name=Below%20Article%20Thumbnails&placement.thumbnail.width=640&placement.thumbnail.height=480&user.session=init";
var fallbackUrl =
  "https://api.taboola.com/1.2/json/apitestaccount/recommendations.get?app.type=web&app.apikey=7be65fc78e52c11727793f68b06d782cff9ede3c&source.id=%2Fdigiday-publishing-summit%2F&source.url=https%3A%2F%2Fblog.taboola.com%2Fdigiday-publishing-summit%2F&source.type=text&placement.organic-type=mix&placement.visible=true&placement.available=true&placement.rec-count=6&placement.name=Below%20Article%20Thumbnails&placement.thumbnail.width=640&placement.thumbnail.height=480&user.session=init";

//function set the language of the header text
async function setHeaderLanguage(header) {
  try {
    // Detectar localização do usuário
    const response = await fetch("https://ipapi.co/json/");
    const data = await response.json();

    if (data.country_code === "US") {
      console.log("Setting main header text");

      return (header.innerHTML = "You May Like");
    } else {
      console.log("Setting alternative header text");

      return (header.innerHTML = "Você Pode Gostar");
    }
  } catch (error) {
    console.error("Error by detecting location, using standard text");
    return (header.innerHTML = "Você Pode Gostar");
  }
}

//function to truncate the title if it is longer then the defined maxChars
function truncateTitle(title, maxLines = 3) {
  const maxChars = maxLines * 30;

  if (title.length <= maxChars) {
    return title;
  }

  return title.substring(0, maxChars - 3) + "...";
}

function createHTMLElement(elementHTML, attributeType, atrributeValue) {
  var createdHTMLTag = document.createElement(elementHTML);
  createdHTMLTag.setAttribute(attributeType, atrributeValue);
  return createdHTMLTag;
}

function appendChildren(parent, children) {
  children.forEach((child) => {
    parent.appendChild(child);
  });
}
//fetch data
async function fetchRecommendations() {
  try {
    let response = await fetch(apiUrl);

    // Se a primeira URL falhar, tenta a segunda
    if (!response.ok) {
      response = await fetch(fallbackUrl);
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error when looking for recommendations:", error);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  var widgetContent = document.getElementById("widget-content");
  var headerText = document.getElementById("header-text");
  await setHeaderLanguage(headerText);

  //get recommendations
  var recommendationResponse = await fetchRecommendations();
  var recommendationList = recommendationResponse.list;

  //delete load spinner
  if (recommendationList) {
    var loadSpinner = document.getElementsByClassName("loading")[0];
    if (loadSpinner && loadSpinner.parentNode) {
      loadSpinner.parentNode.removeChild(loadSpinner);
    }
  }

  //create and populate data for each item
  recommendationList.forEach((item) => {
    console.log(item);
    //create and append recommentation div
    var recomendationDiv = createHTMLElement(
      "div",
      "class",
      "recommendation-item"
    );

    appendChildren(widgetContent, [recomendationDiv]);

    //create anchor tag and append it to the item
    var anchorTag = createHTMLElement("a", "class", item.url);
    anchorTag.href = item.url;
    anchorTag.target = "_blank";
    appendChildren(recomendationDiv, [anchorTag]);

    //create div for thumbnail and append it to the anchor tag
    var thumbnailImgUrl = item.thumbnail[0].url;
    var thumbnail = createHTMLElement("div", "class", "thumbnail-container");
    var img = createHTMLElement("img", "class", "thumbnail-image");
    img.setAttribute("src", thumbnailImgUrl);
    appendChildren(thumbnail, [img]);
    appendChildren(anchorTag, [thumbnail]);

    //create div for content and h3 and append them to the recommendation item
    var itemContentDiv = createHTMLElement("div", "class", "item-content");
    var title = createHTMLElement("h3", "class", "item-title");
    title.textContent = truncateTitle(item.name);
    appendChildren(itemContentDiv, [title]);
    appendChildren(anchorTag, [itemContentDiv]);

    //create brainding div and append it to the thumbnail div
    var branding = item.branding;
    var brandingDiv = createHTMLElement("div", "class", "item-branding");
    brandingDiv.innerHTML = branding;
    appendChildren(itemContentDiv, [brandingDiv]);
  });
});

// Add listener for window resizing
window.addEventListener("resize", () => {
  // Forces recalculation of responsive layout
  document.body.classList.add("resizing");
  setTimeout(() => {
    document.body.classList.remove("resizing");
  }, 100);
});
