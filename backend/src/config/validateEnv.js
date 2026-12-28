const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET"
];

const validateEnv = () => {
    console.log("Checking environment variables...");

    const missingVariables = requiredVariables.filter(
        (variable) => !process.env[variable]
    );

    if (missingVariables.length > 0) {
        console.error(
            `Missing environment variables: ${missingVariables.join(", ")}`
        );
        process.exit(1);
    }

    console.log("Environment variables validated successfully");
};

export default validateEnv;