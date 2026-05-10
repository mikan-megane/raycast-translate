import { ActionPanel, List } from "@raycast/api";
import { ReactElement, useMemo, useState } from "react";
import { LanguageDropdown } from "./QuickTranslate/LanguageDropdown";
import { QuickTranslateListItem } from "./QuickTranslate/QuickTranslateListItem";
import { useDebouncedValue, usePreferences, useSourceLanguage, useTargetLanguages, useTextState } from "./hooks";
import { LanguageCode } from "./languages";
import { ToggleJoinLinesAction } from "./actions";

function processJoinLines(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trimEnd())
    .join(" ")
    .replace(/\.\s+/g, ".\n")
    .replace(/。\s*/g, "。\n")
    .replace(/！\s*/g, "！\n")
    .replace(/？\s*/g, "？\n")
    .replace(/!\s+/g, "!\n")
    .replace(/\?\s+/g, "?\n");
}

export default function QuickTranslate(): ReactElement {
  const [sourceLanguage] = useSourceLanguage();
  const [targetLanguages] = useTargetLanguages();
  const { proxy } = usePreferences();
  const [isShowingDetail, setIsShowingDetail] = useState(true);
  const [text] = useTextState();
  const [userInput, setUserInput] = useState("");
  const [joinLines, setJoinLines] = useState(false);

  const translationSource = userInput || text;
  const rawDebouncedText = useDebouncedValue(translationSource, 500).trim();
  const debouncedText = useMemo(
    () => (joinLines && rawDebouncedText ? processJoinLines(rawDebouncedText) : rawDebouncedText),
    [joinLines, rawDebouncedText],
  );

  const [loadingStates, setLoadingStates] = useState(new Map(targetLanguages.map((lang) => [lang, false])));

  const isAnyLoading = Array.from(loadingStates.values()).some((isLoading) => isLoading);

  function setIsLoading(lang: LanguageCode, isLoading: boolean) {
    setLoadingStates((prev) => new Map(prev).set(lang, isLoading));
  }

  return (
    <List
      searchBarPlaceholder={text ? "Leave empty to use selected text" : "Enter text to translate"}
      searchText={userInput}
      onSearchTextChange={setUserInput}
      isLoading={isAnyLoading}
      isShowingDetail={isShowingDetail}
      searchBarAccessory={<LanguageDropdown />}
    >
      {debouncedText ? (
        <>
          {targetLanguages.map((targetLanguage) => (
            <QuickTranslateListItem
              key={targetLanguage}
              debouncedText={debouncedText}
              languageSet={{ langFrom: sourceLanguage, langTo: [targetLanguage], proxy }}
              isShowingDetail={isShowingDetail}
              setIsShowingDetail={setIsShowingDetail}
              setIsLoading={(isLoading) => setIsLoading(targetLanguage, isLoading)}
              joinLines={joinLines}
              onToggleJoinLines={() => setJoinLines((v) => !v)}
            />
          ))}
          <List.Item
            key="original"
            title="Original"
            detail={<List.Item.Detail markdown={debouncedText.replace(/\n/g, "  \n")} />}
            actions={
              <ActionPanel>
                <ToggleJoinLinesAction joinLines={joinLines} onAction={() => setJoinLines((v) => !v)} />
              </ActionPanel>
            }
          />
        </>
      ) : null}
    </List>
  );
}
