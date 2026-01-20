import AsyncStorage from "@react-native-async-storage/async-storage";
import guides from "../config/toolkitJson";
import * as varProvider from '../utils/VarProvider';
import screenNames from "../config/screenNames";

const modalMapping = {
  "bookmarkLinks": func1,
  "savedArticleList": func2,
  "voiceSearch": func3,
  "bookmark": func5,
  "saveArticle": func6,
  "textSearch": func7,
  "engineChange": func8,
  "setting": func9,
  "notification": func10,
  "eResourceContent": func11,
  "articleNotifier": func12,
  "facetFilters": func13,
  "collectionContent": func14,
  "helpAndFeedback": func15,
  "serviceRequest": func16,
  "domainMessage": func17,
  "openAccessContent": func18
};

export async function setIntractiveGuide() {
  const data = await AsyncStorage.getItem("OnBoardingJson");
  let tempJson = [
    {
      id: "showSavedBookmarkList",
      value: false,
    },
    {
      id: "showTextsearch",
      value: false,
    },
    {
      id: "showVoiceSearch",
      value: false,
    },
    {
      id: "showSearchEngineChange",
      value: false,
    },
    {
      id: "showSavedArticleList",
      value: false
    },
    // {
    //   id: "showShareUrl",
    //   value: false,
    // },
    {
      id: "showbookmarkUrl",
      value: false
    },
    {
      id: "showSaveArticle",
      value: false,
    },
    {
      id: "showSetting",
      value: false,
    },
    {
      id: "showProfileNotification",
      value: false,
    },
    {
      id: "showContent",
      value: false,
    },
    {
      id: "showArticleNotifier",
      value: false,
    },
    {
      id: "showFilter",
      value: false,
    },
    {
      id: "showCollection",
      value: false,
    },
    {
      id: "showServiceRequest",
      value: false,
    },
    {
      id: "showHelpAndFeedback",
      value: false,
    },
    {
      id: "showhAccessBuddyIcon",
      value: false,
    },
    {
      id: "showOpenAccessContent",
      value: false,
    },

  ]
  if (data) {
    // Combine arrays and override values from parsedData in tempJson
    const parsedData = JSON.parse(data);
    var mergedArray = [...tempJson, ...parsedData].reduce((acc, obj) => {
      const existingObj = acc?.find(item => item.id === obj.id);
      if (existingObj) {
        // Override values from b in a
        Object.assign(existingObj, obj);
      } else {
        // Add extra values from a to the result
        acc.push(obj);
      }
      return acc;
    }, []);
    AsyncStorage.setItem("OnBoardingJson", JSON.stringify(mergedArray)).then(() => {
      activateTriggers();
    });
  } else {
    AsyncStorage.setItem("OnBoardingJson", JSON.stringify(tempJson)).then(() => {
      activateTriggers();
    });
  }
}

export async function activateTriggers() {
  try {
    const onBoardingJson = await AsyncStorage.getItem("OnBoardingJson");
    const asyncFuncs = JSON.parse(onBoardingJson);
    const triggeredItems = [];
    for (const guide of guides) {
      const matchingFunc = asyncFuncs?.find((asyncFunc) => asyncFunc.id === guide.id);
      if (matchingFunc && !matchingFunc.value) {
        guide.triggers.forEach((item) => {
          if (!item.value && !triggeredItems.includes(item.id)) {
            triggeredItems.push(item.id);
          }
        });
      }
    }
    triggeredItems.forEach((item) => {
      modalMapping[item]();
    });
  } catch (error) {
    // Handle errors here
    // console.error("Error in activateTriggers:", error);
  }
}

function func1() {
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name == "BookmarkSave") {
      for (i = 0; i < guides.length; i++) {
        guides[i].triggers.map((item, index) => {
          if (item.id === "bookmarkLinks") {
            guides[i].triggers[index].value = true;
            checkIfAllFuncTriggered(guides[i].id)
            guideFunc.unsubscribe()
          }
        })
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func2() {
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name == "ArticleSave") {
      for (i = 0; i < guides.length; i++) {
        guides[i].triggers.map((item, index) => {
          if (item.id === "savedArticleList") {
            guides[i].triggers[index].value = true;
            checkIfAllFuncTriggered(guides[i].id)
            guideFunc.unsubscribe()
          }
        })
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func3() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "SearchKeyword" || data?.event_name === "Search") {
      counter++;
      if (counter >= 3) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "voiceSearch") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func7() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === screenNames.Home && data?.params?.previous != "" && data?.params?.previous != "Background" && data?.params?.previous != "BrowserView Alert Dialog") {
      counter++;
      if (counter >= 3) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "textSearch") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func8() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "SearchKeyword") {
      counter++;
      if (counter >= 5) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "engineChange") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func5() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.params?.name === "BrowserView" && data?.event_name === "Browsing") {
      counter++;
      if (counter >= 4) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "bookmark") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func6() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.params?.name === "BrowserView" && data?.event_name === "Browsing") {
      counter++;
      if (counter >= 6) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "saveArticle") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}


function func9() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === screenNames.ProfileInstitute && data?.params?.previous != "" && data?.params?.previous != "Background") {
      counter++;
      if (counter >= 2) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "setting") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func10() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === screenNames.ProfileInstitute && data?.params?.previous != "" && data?.params?.previous != "Background") {
      counter++;
      if (counter >= 1) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "notification") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func11() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === "Content" && data?.params?.previous != "" && data?.params?.previous != "Background" && data?.params?.previous != "BrowserView Alert Dialog") {
      counter++;
      if (counter >= 3) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "eResourceContent") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func12() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "notifyJournalArticle" && data?.params?.name === "Content") {
      counter++;
      if (counter >= 1) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "articleNotifier") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}



function func13() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === "Content" && data?.params?.previous != "" && data?.params?.previous != "Background" && data?.params?.previous != "BrowserView Alert Dialog") {
      counter++;
      if (counter >= 3) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "facetFilters") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func14() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === screenNames.Collections && data?.params?.previous != "" && data?.params?.previous != "Background" && data?.params?.previous != "BrowserView Alert Dialog") {
      counter++;
      if (counter >= 3) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "collectionContent") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}
function func15() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === screenNames.ProfileInstitute && data?.params?.previous != "" && data?.params?.previous != "Background") {
      counter++;
      if (counter >= 3) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "helpAndFeedback") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func16() {
  let counter = 0;
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "ScreenView" && data?.params?.name === screenNames.ProfileInstitute && data?.params?.previous != "" && data?.params?.previous != "Background") {
      counter++;
      if (counter >= 4) {
        for (i = 0; i < guides.length; i++) {
          guides[i].triggers.map((item, index) => {
            if (item.id === "serviceRequest") {
              guides[i].triggers[index].value = true;
              checkIfAllFuncTriggered(guides[i].id)
              guideFunc.unsubscribe()
            }
          })
        }
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func17() {
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name === "showAccessIcon") {
      for (i = 0; i < guides.length; i++) {
        guides[i].triggers.map((item, index) => {
          if (item.id === "domainMessage") {
            guides[i].triggers[index].value = true;
            checkIfAllFuncTriggered(guides[i].id)
            guideFunc.unsubscribe()
          }
        })
      }

    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function func18() {
  const guideFunc = varProvider.triggerObserver?.subscribe((data) => {
    if (data?.event_name == "openAccessContentList") {
      for (i = 0; i < guides.length; i++) {
        guides[i].triggers.map((item, index) => {
          if (item.id === "openAccessContent") {
            guides[i].triggers[index].value = true;
            checkIfAllFuncTriggered(guides[i].id)
            guideFunc.unsubscribe()
          }
        })
      }
    } else if (data?.event_name == "reset") {
      guideFunc.unsubscribe()
    }
  })
}

function checkIfAllFuncTriggered(params) {
  for (i = 0; i < guides.length; i++) {
    for (j = 0; j < guides[i].triggers.length; j++) {
      if (!guides[i].triggers[j].value) {
        break;
      } else if (guides[i].triggers.length == (j + 1)) {
        if (guides[i].id === params) {
          let guideObj = {
            ...guides[i],
            isShown: false,
            popModal: false,
            isOnBoardingGuide: true,
          }
          modifiedGuideState(guideObj)
        }

      }
    }

  }
}

function checkForID(array, id) {
  return array.some(obj => obj.id === id);
}

export function modifiedGuideState(props) {
  if (!props?.isShown) {
    if (props?.popModal) {
      if (props?.isOnBoardingGuide) {
        if (props.screenName === varProvider.activeScreen) {
          let posonBoard = varProvider.onBoardingHomeGuideVar?.findIndex(e => e.id == props.id);
          if (posonBoard != -1) {
            varProvider.onBoardingHomeGuideVar.splice(posonBoard, 1);
            let tempJson = {
              screenName: props.screenName,
              isModalActive: false,
              isBackground: props?.isBackground,
            };
            runCheckArrayFunc(tempJson)
          }
        }
      } else {
        for (var i = 0; i < varProvider.guidestates.length; i++) {
          if (varProvider.homePopups.includes(varProvider.guidestates[i].id) && varProvider.guidestates[i].isShown == false) {
            if (varProvider.guidestates[i].id === props.id) {
              varProvider.guidestates[i].isShown = true
            }
          }
        }
        let posModal = varProvider.homePopups?.findIndex(e => e == props.id);
        if (posModal != -1) {
          varProvider.homePopups.splice(posModal, 1);
          let tempJson = {
            screenName: props.screenName,
            isModalActive: false,
            isBackground: props?.isBackground,
          };
          runCheckArrayFunc(tempJson)
        }

      }
    }
    else {
      if (props?.isOnBoardingGuide) {
        AsyncStorage.getItem("OnBoardingJson").then((value) => {
          let parseJson = JSON.parse(value)
          parseJson?.find(e => {
            if (!e.value && e.id === props.id) {
              const isIdNotIncluded = checkForID(varProvider.onBoardingHomeGuideVar, props.id);

              if (!isIdNotIncluded) {
                varProvider.onBoardingHomeGuideVar.push(props)
                varProvider.onBoardingHomeGuideVar.sort((a, b) => a.priority - b.priority);
                let tempJson = {
                  screenName: props.screenName,
                  isModalActive: false,
                  isBackground: props?.isBackground,
                };
                runCheckArrayFunc(tempJson)
              }

            }
          })
        })
      } else {
        if (!varProvider.homePopups.includes(props.id)) {
          const idPos = varProvider.guidestates?.findIndex(e => e.id == props.id);
          if (!varProvider.guidestates[idPos].isShown) {
            varProvider.homePopups.unshift(props.id);
            let tempJson = {
              screenName: props.screenName,
              isModalActive: false,
              isBackground: props?.isBackground,
            };
            runCheckArrayFunc(tempJson)
          }
        }
      }
    }

  } else {
    let tempJson = {
      screenName: props.screenName,
      isShown: props.isShown,
      isBackground: props.isBackground
    }
    runCheckArrayFunc(tempJson)
  }
}

const runCheckArrayFunc = (props) => {
  if (props.screenName == varProvider.activeScreen) {
    varProvider.checkArrayForModal.next(props);
  }
}