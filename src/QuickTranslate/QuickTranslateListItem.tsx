import React from "react";
import { ActionPanel, List, Toast, showToast } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { supportedLanguagesByCode } from "../languages";
import { simpleTranslate } from "../simple-translate";
import { LanguageCodeSet } from "../types";
import { ConfigurableCopyPasteActions, OpenOnGoogleTranslateWebsiteAction, ToggleFullTextAction } from "../actions";

export function QuickTranslateListItem(props: {
  debouncedText: string;
  languageSet: LanguageCodeSet;
  isShowingDetail: boolean;
  setIsShowingDetail: (isShowingDetail: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
}) {
  let langFrom = supportedLanguagesByCode[props.languageSet.langFrom];
  const langTo = supportedLanguagesByCode[props.languageSet.langTo[0]];

  const { data: result, isLoading: isLoading } = usePromise(simpleTranslate, [props.debouncedText, props.languageSet], {
    onWillExecute() {
      props.setIsLoading(true);
    },
    onData() {
      props.setIsLoading(false);
    },
    onError(error) {
      props.setIsLoading(false);
      showToast({
        style: Toast.Style.Failure,
        title: `Could not translate to ${langTo.name}`,
        message: error.toString(),
      });
    },
  });

  if (isLoading) {
    return (
      <List.Item
        title={`Translating to ${langTo.name}...`}
        accessories={[
          {
            text: langTo.name,
            tooltip: `${langFrom.name} -> ${langTo.name}`,
          },
        ]}
      />
    );
  }

  if (!result) {
    return null;
  }

  // Reassigning langFrom to the detected language in case it was auto-detected
  langFrom = supportedLanguagesByCode[result.langFrom];

  const translationMarkdown = result.translatedText.replace(/\n/g, "  \n");

  return (
    <List.Item
      key={langTo.code}
      title={result.translatedText.split("\n")[0]}
      accessories={[
        {
          text: `${langFrom.name} → ${langTo.name}`,
          tooltip: `${langFrom.name} -> ${langTo.name}`,
        },
      ]}
      detail={<List.Item.Detail markdown={translationMarkdown} />}
      actions={
        <ActionPanel>
          <ActionPanel.Section>
            <ConfigurableCopyPasteActions defaultActionsPrefix="Translation" value={result.translatedText} />
            <ToggleFullTextAction onAction={() => props.setIsShowingDetail(!props.isShowingDetail)} />
            <OpenOnGoogleTranslateWebsiteAction translationText={props.debouncedText} translation={result} />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}
