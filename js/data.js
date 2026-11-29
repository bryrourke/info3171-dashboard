import { API_URL } from "../config.js";

const monthlyViewsFileName = "avg_view_every_month.csv";
const top100YoutubersFileName = "top_100_youtubers.csv";
export let monthlyViews;
export let top100Youtubers;

//fetch API request to backend for CSV data
const fetchData = async (fileName) => {
  try {
    const response = await fetch(`${API_URL}/retrieveCSV`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ filename: fileName })
    });

    if(!response.ok) {
      throw new Error("Error. Response Code: " + response.status);
    }
    const data = await response.json();
    return data;
  }
  catch(error) {
    console.error(error);
  }
}

const parseDate = () => {
  monthlyViews.map(elem => {
    const dateArray = elem.Month.split("/");

    //convert date string from CSV file to a JavaScript Date object
    elem.Month = new Date(dateArray[2], dateArray[0] - 1, dateArray[1]);
  });
}

export const initializeData = async () => {
  monthlyViews = await fetchData(monthlyViewsFileName);

  parseDate();
  
  top100Youtubers = await fetchData(top100YoutubersFileName);
}



