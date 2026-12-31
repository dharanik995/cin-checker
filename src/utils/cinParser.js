import { COMPANY_TYPES, MCA_STATE_CODES } from "../data/mcaCodes";

const MAX_INCORPORATION_YEAR = 2026;
const MIN_INCORPORATION_YEAR = 1850;

const CIN_REGEX = /^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/;
const LLPIN_REGEX = /^([A-Z]{3})-?(\d{4})$/;

export function parseLLPIN(rawInput) {
    const normalized = rawInput.trim().toUpperCase();
    const match = normalized.match(LLPIN_REGEX);

    if (!match) {
        return {
            input: rawInput,
            normalized,
            entityType: "LLP",
            isValid: false,
            errors: [
                "LLPIN must match AAA-1234 (3 letters, optional hyphen, 4 digits).",
            ],
            warnings: [],
            listingStatus: "N/A (Not encoded in LLPIN)",
            stateCode: null,
            stateName: "N/A (Not encoded in LLPIN)",
            incorporationYear: "N/A (Not encoded in LLPIN)",
            companyTypeCode: "LLP",
            companyTypeName: "Limited Liability Partnership",
            segments: [],
        };
    }

    const [, prefix, serial] = match;
    const formatted = `${prefix}-${serial}`;
    const hadHyphen = normalized.includes("-");

    return {
        input: rawInput,
        normalized: formatted,
        entityType: "LLP",
        isValid: true,
        errors: [],
        warnings: hadHyphen ?
            [] :
            ["Normalized missing hyphen to standard AAA-1234 format."],
        listingStatus: "N/A (Not encoded in LLPIN)",
        stateCode: null,
        stateName: "N/A (Not encoded in LLPIN)",
        incorporationYear: "N/A (Not encoded in LLPIN)",
        companyTypeCode: "LLP",
        companyTypeName: "Limited Liability Partnership",
        segments: [
            { label: "Prefix", value: prefix, valid: true },
            { label: "Serial", value: serial, valid: true },
        ],
    };
}

export function parseCIN(rawInput) {
    const normalized = rawInput.trim().toUpperCase().replace(/\s+/g, "");
    const errors = [];
    const warnings = [];

    if (normalized.length !== 21) {
        errors.push(`Expected 21 characters, got ${normalized.length}.`);
    }

    const match = normalized.match(CIN_REGEX);
    const listingChar = normalized.slice(0, 1);
    const nicCode = normalized.slice(1, 6);
    const stateCode = normalized.slice(6, 8);
    const yearStr = normalized.slice(8, 12);
    const typeCode = normalized.slice(12, 15);
    const regNumber = normalized.slice(15, 21);

    const listingValid = listingChar === "L" || listingChar === "U";
    const nicValid = /^\d{5}$/.test(nicCode);
    const stateName = MCA_STATE_CODES[stateCode] || null;
    const stateValid = Boolean(stateName);
    const yearNum = Number(yearStr);
    const yearValid =
        /^\d{4}$/.test(yearStr) &&
        yearNum >= MIN_INCORPORATION_YEAR &&
        yearNum <= MAX_INCORPORATION_YEAR;
    const typeName = COMPANY_TYPES[typeCode] || null;
    const typeValid = Boolean(typeName);
    const regValid = /^\d{6}$/.test(regNumber);

    if (!listingValid) {
        errors.push(
            `Position 1 must be 'L' (Listed) or 'U' (Unlisted), got '${listingChar || ""}'.`
        );
    }
    if (!nicValid) {
        errors.push(
            `Positions 2-6 (NIC code) must be 5 digits, got '${nicCode}'.`
        );
    }
    if (!stateValid) {
        errors.push(
            `Positions 7-8 (State/ROC) '${stateCode}' is not a recognized MCA code.`
        );
    }
    if (!yearValid) {
        errors.push(
            `Positions 9-12 (Year) '${yearStr}' must be between ${MIN_INCORPORATION_YEAR} and ${MAX_INCORPORATION_YEAR}.`
        );
    }
    if (!typeValid) {
        errors.push(
            `Positions 13-15 (Type) '${typeCode}' is not a recognized company code.`
        );
    }
    if (!regValid) {
        errors.push(
            `Positions 16-21 (ROC serial) must be 6 digits, got '${regNumber}'.`
        );
    }

    const isValid =
        normalized.length === 21 && Boolean(match) && errors.length === 0;

    return {
        input: rawInput,
        normalized,
        entityType: "Company",
        isValid,
        errors,
        warnings,
        listingStatus: listingChar === "L" ?
            "Listed" :
            listingChar === "U" ?
            "Unlisted" :
            "Unknown",
        stateCode,
        stateName: stateName || "Unknown",
        incorporationYear: /^\d{4}$/.test(yearStr) ? yearStr : "Unknown",
        companyTypeCode: typeCode || "Unknown",
        companyTypeName: typeName || "Unknown Company Type",
        segments: [
            { label: "Listing", value: listingChar || "-", valid: listingValid },
            { label: "NIC", value: nicCode || "-", valid: nicValid },
            { label: "State", value: stateCode || "-", valid: stateValid },
            { label: "Year", value: yearStr || "-", valid: yearValid },
            { label: "Type", value: typeCode || "-", valid: typeValid },
            { label: "Serial", value: regNumber || "-", valid: regValid },
        ],
    };
}

export function parseIdentifier(rawLine) {
    const trimmed = rawLine.trim();
    const upper = trimmed.toUpperCase();

    if (
        LLPIN_REGEX.test(upper) ||
        (upper.includes("-") && !/^[LU]\d/.test(upper))
    ) {
        return parseLLPIN(trimmed);
    }
    return parseCIN(trimmed);
}

export function parseBatch(text) {
    const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    const seenCount = new Map();
    const items = lines.map((line, index) => {
        const parsed = parseIdentifier(line);
        const key = parsed.normalized;
        const count = (seenCount.get(key) || 0) + 1;
        seenCount.set(key, count);

        return {
            id: `${index + 1}-${key}`,
            lineNumber: index + 1,
            ...parsed,
            isDuplicate: count > 1,
        };
    });

    const summary = {
        total: items.length,
        valid: items.filter((i) => i.isValid).length,
        invalid: items.filter((i) => !i.isValid).length,
        companies: items.filter((i) => i.entityType === "Company").length,
        llps: items.filter((i) => i.entityType === "LLP").length,
        duplicates: items.filter((i) => i.isDuplicate).length,
    };

    return { items, summary };
}