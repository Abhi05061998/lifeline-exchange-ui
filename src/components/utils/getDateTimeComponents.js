const getDateTimeComponents = (dateString, locale = "en-IN") => {
	const monthNames = {
		"en-IN": [
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December",
		],
	};
	const getOrdinalSuffix = (day) => {
		const pr = new Intl.PluralRules("en-US", { type: "ordinal" });
		const rule = pr.select(day);

		switch (rule) {
			case "one":
				return "st";
			case "two":
				return "nd";
			case "few":
				return "rd";
			default:
				return "th";
		}
	};
	const dateObj = new Date(dateString);

	const components = {
		day: dateObj.toLocaleString(locale, { day: "2-digit" }),
		month: monthNames[locale][dateObj.getMonth()],
		year: dateObj.toLocaleString(locale, { year: "numeric" }),
		weekDay: dateObj.toLocaleString(locale, { weekday: "long" }),
		hour: dateObj
			.toLocaleString(locale, { hour: "2-digit", hour12: true })
			.split(" ")[0],
		minute: dateObj.toLocaleString(locale, { minute: "2-digit" }),
		second: dateObj.toLocaleString(locale, { second: "2-digit" }),
		amPm: dateObj
			.toLocaleString(locale, { hour: "2-digit", hour12: true })
			.split(" ")[1]
			.toUpperCase(),
	};
	const datetime = {
		date: `${components.day}${getOrdinalSuffix(parseInt(components.day))} ${components.month}, ${components.year}`,
		time: `${components.hour}:${components.minute}:${components.second} ${components.amPm}`,
		weekDay: components.weekDay,
	};
	const dateTimeArray = [
		datetime.weekDay,
		", ",
		" ",
		datetime.date,
		" ",
		"at ",
		datetime.time,
	];
	return dateTimeArray;
};

export default getDateTimeComponents;
