import Razorpay from 'razorpay';
const razorpay = new Razorpay({
    key_id: "rzp_test_T5qT5Wea5n3h1Y",
    key_secret: "oL46knGtawj760xQ6AONc9PY"
});
async function run() {
    try {
        const link = await razorpay.paymentLink.create({
            amount: 14950,
            currency: "INR",
            reference_id: "test-1234",
            description: "Test Payment",
            customer: {
                name: "Customer",
                contact: "+919999999999",
                email: "customer@example.com"
            }
        });
        console.log("Success:", link);
    } catch (e: any) {
        console.log("Error:", e);
    }
}
run();
