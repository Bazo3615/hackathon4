import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

type RequestFileKind = "audio" | "image" | "video";

type RequestAttachment = {
  id: string;
  kind: RequestFileKind | null;
  name: string;
  size?: number;
  uri: string;
};

type RequestTabProps = {
  capturedGpsLabel: string;
  exactLocationMethod: string;
  formatBytes: (value?: number) => string;
  gpsSuggestion: string;
  handleCaptureGpsLocation: () => Promise<void> | void;
  issueGroup: string;
  locationBuildingNumber: string;
  locationNearbyLandmark: string;
  locationStreetName: string;
  mainCategory: string;
  onRemoveRequestAttachment: (attachmentId: string) => void;
  onSelectAudioFiles: () => void;
  onSelectRequestFiles: () => void;
  onSetExactLocationMethod: (value: string) => void;
  onSetIssueGroup: (value: string) => void;
  onSetKhoroo: (value: string) => void;
  onSetLocationBuildingNumber: (value: string) => void;
  onSetLocationNearbyLandmark: (value: string) => void;
  onSetLocationStreetName: (value: string) => void;
  onSetMainCategory: (value: string) => void;
  onSetPriority: (value: string) => void;
  onSetRequestDetails: (value: string) => void;
  onSetRequestType: (value: string) => void;
  onSetSelectedDistrict: (value: string) => void;
  onSetSelectedLandmark: (value: string) => void;
  onSubmitRequest: () => void;
  onToggleTag: (tag: string) => void;
  priority: string;
  requestAttachmentError: string;
  requestAttachments: RequestAttachment[];
  requestDetails: string;
  requestType: string;
  selectedDistrict: string;
  selectedKhoroo: string;
  selectedLandmark: string;
  selectedTags: readonly string[];
  styles: Record<string, any>;
  submittingRequest: boolean;
};

type DropdownKey =
  | "district"
  | "exactMethod"
  | "issueGroup"
  | "issueType"
  | "khoroo"
  | "landmark"
  | "mainCategory"
  | "priority";

const REQUEST_CATEGORY_TREE = [
  {
    label: "Зам ба тээвэр",
    groups: [
      {
        label: "Замын эвдрэл",
        options: [
          "Нүх, хонхор",
          "Хагарсан зам",
          "Зам нуралт",
          "Тэгш бус зам",
          "Цөмөрсөн нүх",
          "Эвдэрсэн хашлага",
          "Эвдэрсэн тусгаарлах зурвас",
          "Замын элэгдэл",
          "Суларсан асфальт",
          "Аюултай нээлттэй нүх",
          "Эвдэрсэн гүүр",
          "Эвдэрсэн хамгаалалтын хашлага",
          "Замын хөвөөний эвдрэл",
          "Усанд гэмтсэн зам",
          "Мөсний гэмтэлтэй зам",
          "Шавар ихтэй зам",
          "Хучилтгүй замын асуудал",
        ],
      },
      {
        label: "Замын хөдөлгөөний асуудал",
        options: [
          "Хэт түгжрэл",
          "Эвдэрсэн гэрлэн дохио",
          "Гэрлэн дохионы хугацааны алдаа",
          "Тэмдэг дутуу",
          "Халхлагдсан замын тэмдэг",
          "Арилсан эгнээний тэмдэглэгээ",
          "Аюултай уулзвар",
          "Зөвшөөрөлгүй эргэлтийн бүс",
          "Зөвшөөрөлгүй зогсолт",
          "Давхар зогсолт",
          "Зам хаалттай",
          "Барилгаас шалтгаалсан хөдөлгөөний саад",
          "Нэгтгэх хэсэг аюултай",
          "Хурд хязгаарлалтгүй хэсэг",
          "Хурд сааруулагч дутуу",
          "Осол ихтэй хэсэг",
          "Сургуулийн бүсийн аюул",
          "Осол гарах өндөр эрсдэлтэй бүс",
        ],
      },
      {
        label: "Нийтийн тээвэр",
        options: [
          "Автобус хоцролт",
          "Автобус ирээгүй",
          "Автобус хэт дүүргэлттэй",
          "Эвдэрсэн буудал",
          "Бохир буудал",
          "Саравчгүй буудал",
          "Гэрэлтүүлэггүй буудал",
          "Маршрутын мэдээлэлгүй",
          "Карт уншигчийн асуудал",
          "Маршрутын зөрчил",
          "Жолоодлого аюултай",
          "Жолоочийн гомдол",
          "Нэмэлт буудал шаардлагатай",
          "Автобусны тоо нэмэх шаардлагатай",
          "Маршрут өргөтгөх шаардлагатай",
        ],
      },
      {
        label: "Явган хүний дэд бүтэц",
        options: [
          "Эвдэрсэн явган зам",
          "Хаагдсан явган зам",
          "Явган зам хэт нарийн",
          "Явган зам байхгүй",
          "Мөстсөн явган зам",
          "Ус тогтсон явган зам",
          "Аюултай гарц",
          "Зебра гарц дутуу",
          "Явган хүний гэрлэн дохио эвдэрсэн",
          "Тэргэнцэр нэвтрэх боломжгүй",
          "Аюултай шат",
          "Алхах орчин муу",
          "Налуу зам дутуу",
          "Явган доогуур гарц аюултай",
          "Явган дээгүүр гарц аюултай",
          "Явган хүний бүсийг машин эзэлсэн",
        ],
      },
      {
        label: "Дугуйн дэд бүтэц",
        options: [
          "Дугуйн зам байхгүй",
          "Эвдэрсэн дугуйн зам",
          "Хаагдсан дугуйн зам",
          "Дугуй унахад аюултай бүс",
          "Дугуйн зогсоол шаардлагатай",
          "Дугуйн замын тэмдэглэгээ муу",
        ],
      },
      {
        label: "Зогсоолын асуудал",
        options: [
          "Зөвшөөрөлгүй зогсоол",
          "Явган зам дээрх зогсоол",
          "Хөдөлгөөн хаасан зогсоол",
          "Эзэнгүй орхисон тээврийн хэрэгсэл",
          "Зогсоолын хүрэлцээ муу",
          "Төлбөртэй зогсоолын асуудал",
          "Зогсоолын төхөөрөмж эвдэрсэн",
          "Аюултай зогсоолын бүс",
        ],
      },
    ],
  },
  {
    label: "Хот төлөвлөлт ба хөгжил",
    groups: [
      {
        label: "Барилгын асуудал",
        options: [
          "Аюултай барилга угсралт",
          "Барилгын тоосжилт",
          "Барилгын дуу чимээ",
          "Барилгын хог хаягдал",
          "Барилгаас шалтгаалсан зам хаалт",
          "Барилгаас шалтгаалсан явган замын хаалт",
          "Кран аюултай байрласан",
          "Хамгаалалтын хашаа байхгүй",
          "Шөнийн барилгын ажил",
          "Зөвшөөрөлгүй барилга",
          "Барилгын зохион байгуулалт муу",
        ],
      },
      {
        label: "Нийтийн талбайн асуудал",
        options: [
          "Эвдэрсэн талбай",
          "Эвдэрсэн тоглоомын талбай",
          "Эвдэрсэн сандал",
          "Эвдэрсэн нийтийн бие засах газар",
          "Ногоон байгууламж муу",
          "Ногоон байгууламж хүрэлцээгүй",
          "Гэрэлтүүлэг муу",
          "Нийтийн талбай аюултай",
          "Эзгүй орхигдсон хоосон газар",
          "Ханын бичиглэл, граффити",
          "Орчны өнгө үзэмж сайжруулах шаардлагатай",
        ],
      },
      {
        label: "Гудамжны дэд бүтэц",
        options: [
          "Гудамжны гэрэл эвдэрсэн",
          "Гэрэл анивчдаг",
          "Хэт харанхуй бүс",
          "Цахилгааны шон гэмтсэн",
          "Ил утас",
          "Нээлттэй таггүй худаг",
          "Эвдэрсэн ус зайлуулах таг",
          "Үерлэдэг бүс",
          "Ус зайлуулах шугам муу",
          "Ус тогтдог хэсэг",
        ],
      },
      {
        label: "Хүртээмж ба хүртээл",
        options: [
          "Тэргэнцрийн гарц байхгүй",
          "Налуу зам дутуу",
          "Ахмад настанд аюултай орчин",
          "Хүүхдэд аюултай орчин",
          "Хүртээмжийн саад",
          "Хүртээмжийн шийдэл муу",
        ],
      },
      {
        label: "Аюулын эрсдэл",
        options: [
          "Дээрээс унах эрсдэлтэй зүйл",
          "Аюултай орхигдсон барилга байгууламж",
          "Галын аюул",
          "Аюултай гүүр",
          "Аюултай туннель",
          "Аюултай тулгуур хана",
          "Хөрсний гулгалтын эрсдэл",
          "Үерийн эрсдэлтэй бүс",
        ],
      },
      {
        label: "Сайжруулалтын хүсэлт",
        options: [
          "Зам засвар хүсэх",
          "Явган зам шинээр хүсэх",
          "Дугуйн зам хүсэх",
          "Явган гарц хүсэх",
          "Хурд сааруулагч хүсэх",
          "Гэрлэн дохио хүсэх",
          "Гудамжны гэрэлтүүлэг хүсэх",
          "Автобусны буудал хүсэх",
          "Зогсоолын талбай хүсэх",
          "Парк хүсэх",
          "Тоглоомын талбай хүсэх",
          "Мод тарих хүсэлт",
          "Ус зайлуулах шугам сайжруулах хүсэлт",
          "Хотын өнгө үзэмж сайжруулах хүсэлт",
        ],
      },
    ],
  },
] as const;

const DISTRICT_OPTIONS = [
  "Багануур",
  "Багахангай",
  "Баянгол",
  "Баянзүрх",
  "Чингэлтэй",
  "Хан-Уул",
  "Налайх",
  "Сонгинохайрхан",
  "Сүхбаатар",
] as const;

const createKhorooOptions = (count: number): string[] =>
  Array.from({ length: count }, (_, index) => `${index + 1}-р хороо`);

const DISTRICT_KHOROO_MAP: Record<string, string[]> = {
  "Багануур": createKhorooOptions(5),
  "Багахангай": createKhorooOptions(2),
  "Баянгол": createKhorooOptions(25),
  "Баянзүрх": createKhorooOptions(43),
  "Сонгинохайрхан": createKhorooOptions(43),
  "Сүхбаатар": createKhorooOptions(20),
  "Налайх": createKhorooOptions(8),
  "Хан-Уул": createKhorooOptions(25),
  "Чингэлтэй": createKhorooOptions(24),
};

const EXACT_LOCATION_METHOD_OPTIONS = [
  "Газрын зураг дээр pin тавих",
  "Ойролцоох объект сонгох",
  "Хаягаар оруулах",
] as const;

const LANDMARK_OPTIONS = [
  "Зам",
  "Уулзвар",
  "Автобусны буудал",
  "Гүүр",
  "Туннель",
  "Орон сууцны хороолол",
  "Сургуулийн бүс",
  "Барилгын бүс",
  "Зогсоолын талбай",
  "Явган зам",
  "Дугуйн зам",
  "Нийтийн талбай",
] as const;

const PRIORITY_OPTIONS = ["Бага", "Дунд", "Өндөр", "Шуурхай / Онцгой"] as const;

const TAG_OPTIONS = [
  "аюултай",
  "сургуулийн-бүс",
  "шөнийн-цаг",
  "үер",
  "замын-хөдөлгөөн",
  "явган-хүн",
  "хүртээмж",
  "яаралтай",
  "давтагддаг-асуудал",
  "барилга",
  "нийтийн-тээвэр",
] as const;

const AUTO_CRITICAL_ISSUES = new Set([
  "Нээлттэй таггүй худаг",
  "Зам нуралт",
  "Үерлэдэг бүс",
  "Ил утас",
  "Аюултай гүүр",
  "Осол гарах өндөр эрсдэлтэй бүс",
]);

const CRITICAL_PRIORITY = "Шуурхай / Онцгой";

export default function RequestTab({
  capturedGpsLabel,
  exactLocationMethod,
  formatBytes,
  gpsSuggestion,
  handleCaptureGpsLocation,
  issueGroup,
  locationBuildingNumber,
  locationNearbyLandmark,
  locationStreetName,
  mainCategory,
  onRemoveRequestAttachment,
  onSelectAudioFiles,
  onSelectRequestFiles,
  onSetExactLocationMethod,
  onSetIssueGroup,
  onSetKhoroo,
  onSetLocationBuildingNumber,
  onSetLocationNearbyLandmark,
  onSetLocationStreetName,
  onSetMainCategory,
  onSetPriority,
  onSetRequestDetails,
  onSetRequestType,
  onSetSelectedDistrict,
  onSetSelectedLandmark,
  onSubmitRequest,
  onToggleTag,
  priority,
  requestAttachmentError,
  requestAttachments,
  requestDetails,
  requestType,
  selectedDistrict,
  selectedKhoroo,
  selectedLandmark,
  selectedTags,
  styles,
  submittingRequest,
}: RequestTabProps) {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const [khorooSearchQuery, setKhorooSearchQuery] = useState("");

  const mainCategoryOptions = useMemo(
    () => REQUEST_CATEGORY_TREE.map((item) => item.label),
    [],
  );

  const issueGroupOptions = useMemo(() => {
    const category = REQUEST_CATEGORY_TREE.find((item) => item.label === mainCategory);
    if (!category) return [];
    return category.groups.map((group) => group.label);
  }, [mainCategory]);

  const requestTypeOptions = useMemo(() => {
    const category = REQUEST_CATEGORY_TREE.find((item) => item.label === mainCategory);
    const group = category?.groups.find((item) => item.label === issueGroup);
    return group?.options ?? [];
  }, [issueGroup, mainCategory]);

  const khorooOptions = useMemo(() => {
    if (!selectedDistrict) return [];
    const source = DISTRICT_KHOROO_MAP[selectedDistrict] ?? [];
    const query = khorooSearchQuery.trim().toLowerCase();
    if (!query) return source;
    return source.filter((option) => option.toLowerCase().includes(query));
  }, [khorooSearchQuery, selectedDistrict]);

  useEffect(() => {
    if (requestType && AUTO_CRITICAL_ISSUES.has(requestType) && priority !== CRITICAL_PRIORITY) {
      onSetPriority(CRITICAL_PRIORITY);
    }
  }, [onSetPriority, priority, requestType]);

  const toggleDropdown = (key: DropdownKey) => {
    setOpenDropdown((previous) => (previous === key ? null : key));
  };

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  return (
    <>
      <Text style={styles.requestLeadTitle}>Шинэ санал, хүсэлт илгээх</Text>

      <View style={styles.requestFormCard}>
        <View
          style={[
            styles.formField,
            openDropdown === "mainCategory" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>Үндсэн ангилал</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("mainCategory")}>
              <Text style={styles.selectText}>{mainCategory || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "mainCategory" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "mainCategory" ? (
              <View style={styles.selectOptions}>
                {mainCategoryOptions.map((option, index) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.selectOption,
                      index < mainCategoryOptions.length - 1
                        ? styles.selectOptionBorder
                        : undefined,
                    ]}
                    onPress={() => {
                      onSetMainCategory(option);
                      onSetIssueGroup("");
                      onSetRequestType("");
                      closeDropdown();
                    }}
                  >
                    <Text
                      style={[
                        styles.selectOptionText,
                        mainCategory === option ? styles.selectOptionTextActive : undefined,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.formField,
            openDropdown === "issueGroup" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>Дэд ангилал</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("issueGroup")}>
              <Text style={styles.selectText}>{issueGroup || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "issueGroup" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "issueGroup" ? (
              <View style={styles.selectOptions}>
                {issueGroupOptions.length ? (
                  issueGroupOptions.map((option, index) => (
                    <Pressable
                      key={option}
                      style={[
                        styles.selectOption,
                        index < issueGroupOptions.length - 1
                          ? styles.selectOptionBorder
                          : undefined,
                      ]}
                      onPress={() => {
                        onSetIssueGroup(option);
                        onSetRequestType("");
                        closeDropdown();
                      }}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          issueGroup === option ? styles.selectOptionTextActive : undefined,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <View style={styles.selectOption}>
                    <Text style={styles.selectOptionText}>Эхлээд үндсэн ангиллаа сонгоно уу.</Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.formField,
            openDropdown === "issueType" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>Асуудлын төрөл</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("issueType")}>
              <Text style={styles.selectText}>{requestType || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "issueType" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "issueType" ? (
              <View style={styles.selectOptions}>
                {requestTypeOptions.length ? (
                  requestTypeOptions.map((option, index) => (
                    <Pressable
                      key={option}
                      style={[
                        styles.selectOption,
                        index < requestTypeOptions.length - 1
                          ? styles.selectOptionBorder
                          : undefined,
                      ]}
                      onPress={() => {
                        onSetRequestType(option);
                        closeDropdown();
                      }}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          requestType === option ? styles.selectOptionTextActive : undefined,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <View style={styles.selectOption}>
                    <Text style={styles.selectOptionText}>Эхлээд дэд ангиллаа сонгоно уу.</Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.formField,
            openDropdown === "district" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>1-р алхам: Дүүрэг</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("district")}>
              <Text style={styles.selectText}>{selectedDistrict || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "district" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "district" ? (
              <View style={styles.selectOptions}>
                {DISTRICT_OPTIONS.map((option, index) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.selectOption,
                      index < DISTRICT_OPTIONS.length - 1
                        ? styles.selectOptionBorder
                        : undefined,
                    ]}
                    onPress={() => {
                      onSetSelectedDistrict(option);
                      onSetKhoroo("");
                      setKhorooSearchQuery("");
                      closeDropdown();
                    }}
                  >
                    <Text
                      style={[
                        styles.selectOptionText,
                        selectedDistrict === option ? styles.selectOptionTextActive : undefined,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.formField,
            openDropdown === "khoroo" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>2-р алхам: Хороо</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("khoroo")}>
              <Text style={styles.selectText}>{selectedKhoroo || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "khoroo" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "khoroo" ? (
              <View style={styles.selectOptions}>
                <View style={styles.selectSearchWrap}>
                  <Feather color="#5A6160" name="search" size={16} />
                  <TextInput
                    onChangeText={setKhorooSearchQuery}
                    placeholder="Хороо хайх..."
                    placeholderTextColor="#7D867D"
                    style={styles.selectSearchInput}
                    value={khorooSearchQuery}
                  />
                </View>
                {khorooOptions.length ? (
                  khorooOptions.map((option, index) => (
                    <Pressable
                      key={option}
                      style={[
                        styles.selectOption,
                        index < khorooOptions.length - 1
                          ? styles.selectOptionBorder
                          : undefined,
                      ]}
                      onPress={() => {
                        onSetKhoroo(option);
                        closeDropdown();
                      }}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          selectedKhoroo === option ? styles.selectOptionTextActive : undefined,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <View style={styles.selectOption}>
                    <Text style={styles.selectOptionText}>
                      {selectedDistrict
                        ? "Хайлтад тохирох хороо олдсонгүй."
                        : "Эхлээд дүүргээ сонгоно уу."}
                    </Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>
          {gpsSuggestion ? <Text style={styles.inlineHelperText}>{gpsSuggestion}</Text> : null}
        </View>

        <View
          style={[
            styles.formField,
            openDropdown === "exactMethod" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>3-р алхам: Байршлыг тодорхойлох</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("exactMethod")}>
              <Text style={styles.selectText}>{exactLocationMethod || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "exactMethod" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "exactMethod" ? (
              <View style={styles.selectOptions}>
                {EXACT_LOCATION_METHOD_OPTIONS.map((option, index) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.selectOption,
                      index < EXACT_LOCATION_METHOD_OPTIONS.length - 1
                        ? styles.selectOptionBorder
                        : undefined,
                    ]}
                    onPress={() => {
                      onSetExactLocationMethod(option);
                      if (option !== "Ойролцоох объект сонгох") {
                        onSetSelectedLandmark("");
                      }
                      closeDropdown();
                    }}
                  >
                    <Text
                      style={[
                        styles.selectOptionText,
                        exactLocationMethod === option
                          ? styles.selectOptionTextActive
                          : undefined,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        {exactLocationMethod === "Газрын зураг дээр pin тавих" ? (
          <View style={styles.formField}>
            <Pressable onPress={() => void handleCaptureGpsLocation()} style={styles.secondaryAction}>
              <MaterialCommunityIcons color="#056D1E" name="crosshairs-gps" size={20} />
              <Text style={styles.secondaryActionText}>GPS байршлаа авах</Text>
            </Pressable>
            <Text style={styles.inlineHelperText}>{capturedGpsLabel}</Text>
          </View>
        ) : null}

        {exactLocationMethod === "Ойролцоох объект сонгох" ? (
          <View
            style={[
              styles.formField,
              openDropdown === "landmark" ? styles.formFieldDropdownOpen : undefined,
            ]}
          >
            <Text style={styles.formLabel}>Объектын төрөл</Text>
            <View style={styles.selectWrap}>
              <Pressable style={styles.selectInput} onPress={() => toggleDropdown("landmark")}>
                <Text style={styles.selectText}>{selectedLandmark || "Сонгоно уу..."}</Text>
                <Feather
                  color="#5A6160"
                  name={openDropdown === "landmark" ? "chevron-up" : "chevron-down"}
                  size={22}
                />
              </Pressable>
              {openDropdown === "landmark" ? (
                <View style={styles.selectOptions}>
                  {LANDMARK_OPTIONS.map((option, index) => (
                    <Pressable
                      key={option}
                      style={[
                        styles.selectOption,
                        index < LANDMARK_OPTIONS.length - 1
                          ? styles.selectOptionBorder
                          : undefined,
                      ]}
                      onPress={() => {
                        onSetSelectedLandmark(option);
                        closeDropdown();
                      }}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          selectedLandmark === option ? styles.selectOptionTextActive : undefined,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        {exactLocationMethod === "Хаягаар оруулах" ? (
          <>
            <View style={styles.formField}>
              <Text style={styles.formLabel}>Гудамжны нэр</Text>
              <TextInput
                onChangeText={onSetLocationStreetName}
                placeholder="Жишээ: Энхтайваны өргөн чөлөө"
                placeholderTextColor="#AFB8AD"
                style={styles.formInput}
                value={locationStreetName}
              />
            </View>
            <View style={styles.formField}>
              <Text style={styles.formLabel}>Байр/тоотын дугаар</Text>
              <TextInput
                onChangeText={onSetLocationBuildingNumber}
                placeholder="Жишээ: 25Б"
                placeholderTextColor="#AFB8AD"
                style={styles.formInput}
                value={locationBuildingNumber}
              />
            </View>
            <View style={styles.formField}>
              <Text style={styles.formLabel}>Ойролцоох таних тэмдэг</Text>
              <TextInput
                onChangeText={onSetLocationNearbyLandmark}
                placeholder="Жишээ: 44-р сургуулийн урд"
                placeholderTextColor="#AFB8AD"
                style={styles.formInput}
                value={locationNearbyLandmark}
              />
            </View>
          </>
        ) : null}

        <View
          style={[
            styles.formField,
            openDropdown === "priority" ? styles.formFieldDropdownOpen : undefined,
          ]}
        >
          <Text style={styles.formLabel}>Эрэмбэ</Text>
          <View style={styles.selectWrap}>
            <Pressable style={styles.selectInput} onPress={() => toggleDropdown("priority")}>
              <Text style={styles.selectText}>{priority || "Сонгоно уу..."}</Text>
              <Feather
                color="#5A6160"
                name={openDropdown === "priority" ? "chevron-up" : "chevron-down"}
                size={22}
              />
            </Pressable>
            {openDropdown === "priority" ? (
              <View style={styles.selectOptions}>
                {PRIORITY_OPTIONS.map((option, index) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.selectOption,
                      index < PRIORITY_OPTIONS.length - 1
                        ? styles.selectOptionBorder
                        : undefined,
                    ]}
                    onPress={() => {
                      onSetPriority(option);
                      closeDropdown();
                    }}
                  >
                    <Text
                      style={[
                        styles.selectOptionText,
                        priority === option ? styles.selectOptionTextActive : undefined,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.formField}>
          <Text style={styles.formLabel}>Таг сонгох</Text>
          <View style={styles.tagList}>
            {TAG_OPTIONS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  style={[styles.tagChip, isSelected ? styles.tagChipActive : undefined]}
                  onPress={() => onToggleTag(tag)}
                >
                  <Text
                    style={[styles.tagChipText, isSelected ? styles.tagChipTextActive : undefined]}
                  >
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.formField}>
          <Text style={styles.formLabel}>Нэмэлт тайлбар</Text>
          <TextInput
            multiline
            placeholder={"Нөхцөл байдал, давтамж, хэзээнээс эхэлснийг бичнэ үү..."}
            placeholderTextColor="#AFB8AD"
            style={[styles.formInput, styles.formTextarea]}
            textAlignVertical="top"
            onChangeText={onSetRequestDetails}
            value={requestDetails}
          />
        </View>

        <View style={styles.formField}>
          <Text style={styles.formLabel}>Нотлох баримт (Зураг, Видео, Дуу)</Text>
          <View style={styles.uploadArea}>
            <Pressable onPress={onSelectRequestFiles} style={styles.uploadTapArea}>
              <MaterialCommunityIcons color="#056B1E" name="image-multiple-outline" size={40} />
              <Text style={styles.uploadLead}>Зураг эсвэл видео сонгоно уу</Text>
              <Text style={styles.uploadAction}>СОНГОХ</Text>
              <Text style={styles.uploadFormats}>PNG, JPG, MP4, MOV (Макс 10МБ)</Text>
            </Pressable>

            <Pressable onPress={onSelectAudioFiles} style={styles.voiceUploadButton}>
              <MaterialCommunityIcons color="#056B1E" name="microphone-outline" size={18} />
              <Text style={styles.voiceUploadButtonText}>Дууны файл нэмэх</Text>
            </Pressable>

            {requestAttachments.length > 0 ? (
              <View style={styles.uploadList}>
                {requestAttachments.map((attachment) => {
                  const isImage = attachment.kind === "image";
                  const iconName =
                    attachment.kind === "video"
                      ? "file-video-outline"
                      : attachment.kind === "audio"
                        ? "microphone-outline"
                        : "file-document-outline";

                  return (
                    <View key={attachment.id} style={styles.uploadItemRow}>
                      {isImage ? (
                        <Image source={{ uri: attachment.uri }} style={styles.uploadImageThumb} />
                      ) : (
                        <View style={styles.uploadDocIconWrap}>
                          <MaterialCommunityIcons color="#2B5A2D" name={iconName} size={22} />
                        </View>
                      )}

                      <View style={styles.uploadMeta}>
                        <Text numberOfLines={1} style={styles.uploadFileName}>
                          {attachment.name}
                        </Text>
                        <Text style={styles.uploadFileSize}>{formatBytes(attachment.size)}</Text>
                      </View>

                      <Pressable
                        hitSlop={8}
                        onPress={() => onRemoveRequestAttachment(attachment.id)}
                        style={styles.uploadRemoveButton}
                      >
                        <Feather color="#9B1111" name="x" size={18} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>

          {requestAttachmentError ? (
            <Text style={styles.uploadErrorText}>{requestAttachmentError}</Text>
          ) : null}
        </View>

        <Pressable
          style={[
            styles.submitButton,
            submittingRequest ? styles.submitButtonDisabled : undefined,
          ]}
          onPress={onSubmitRequest}
          disabled={submittingRequest}
        >
          {submittingRequest ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons color="#FFFFFF" name="send-outline" size={24} />
              <Text style={styles.submitButtonText}>Хүсэлт илгээх</Text>
            </>
          )}
        </Pressable>
      </View>
    </>
  );
}

