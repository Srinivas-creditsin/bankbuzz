import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const PrivacyPolicyPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="privacy-policy-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 mb-6"
          data-testid="back-home-btn"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Home
        </button>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
          <p className="text-sm text-slate-600 mb-8">Last Updated: January 2026</p>

          <div className="prose prose-slate max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">1. Introduction</h2>
              <p className="text-slate-700">
                Welcome to BankBuzz.in ("we," "our," or "us"). We are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">2. Information We Collect</h2>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">2.1 Personal Information</h3>
              <p className="text-slate-700 mb-3">We collect information that you provide directly to us:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Name and email address (when you register an account)</li>
                <li>Reviews and ratings you submit</li>
                <li>Favorite cards you save</li>
                <li>Communication preferences</li>
              </ul>

              <h3 className="text-xl font-semibold text-slate-800 mb-2 mt-4">2.2 Automatically Collected Information</h3>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>IP address and browser type</li>
                <li>Device information</li>
                <li>Pages visited and time spent on site</li>
                <li>Referring website addresses</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">3. How We Use Your Information</h2>
              <p className="text-slate-700 mb-3">We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Provide and maintain our services</li>
                <li>Personalize your experience</li>
                <li>Send you updates about new credit cards (if you opt-in)</li>
                <li>Respond to your comments and questions</li>
                <li>Improve our website and services</li>
                <li>Detect and prevent fraud</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">4. Information Sharing</h2>
              <p className="text-slate-700 mb-3">
                We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li><strong>With Your Consent:</strong> When you explicitly agree to share information</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                <li><strong>Service Providers:</strong> With trusted partners who help operate our website (under strict confidentiality)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">5. Data Security</h2>
              <p className="text-slate-700">
                We implement appropriate technical and organizational security measures to protect your personal information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">6. Your Rights</h2>
              <p className="text-slate-700 mb-3">You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Access your personal information</li>
                <li>Correct inaccurate data</li>
                <li>Request deletion of your account</li>
                <li>Opt-out of marketing communications</li>
                <li>Export your data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">7. Cookies</h2>
              <p className="text-slate-700">
                We use cookies and similar tracking technologies to enhance your experience on our website. You can control cookies through your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">8. Children's Privacy</h2>
              <p className="text-slate-700">
                Our services are not intended for individuals under 18 years of age. We do not knowingly collect personal information from children.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">9. Changes to This Policy</h2>
              <p className="text-slate-700">
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">10. Contact Us</h2>
              <p className="text-slate-700">
                If you have any questions about this Privacy Policy, please contact us at:
                <br />
                <strong>Email:</strong> privacy@bankbuzz.in
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TermsOfServicePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="terms-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Home
        </button>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Terms of Service</h1>
          <p className="text-sm text-slate-600 mb-8">Last Updated: January 2026</p>

          <div className="prose prose-slate max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">1. Acceptance of Terms</h2>
              <p className="text-slate-700">
                By accessing and using BankBuzz.in, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">2. Description of Service</h2>
              <p className="text-slate-700">
                BankBuzz.in is a credit card comparison platform that provides information, reviews, and comparison tools for credit cards available in India. We are an independent information service and are not affiliated with any credit card issuer or financial institution.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">3. User Account</h2>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">3.1 Registration</h3>
              <p className="text-slate-700 mb-3">
                To access certain features, you may need to create an account. You agree to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Provide accurate and complete information</li>
                <li>Maintain the security of your password</li>
                <li>Be responsible for all activities under your account</li>
                <li>Notify us immediately of any unauthorized use</li>
              </ul>

              <h3 className="text-xl font-semibold text-slate-800 mb-2 mt-4">3.2 Account Termination</h3>
              <p className="text-slate-700">
                We reserve the right to suspend or terminate your account if you violate these terms or engage in fraudulent activity.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">4. User Content</h2>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">4.1 Reviews and Ratings</h3>
              <p className="text-slate-700 mb-3">When posting reviews, you agree to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Provide honest and accurate feedback</li>
                <li>Not post offensive, defamatory, or illegal content</li>
                <li>Not impersonate others or post fake reviews</li>
                <li>Grant us a license to use your content on our platform</li>
              </ul>

              <h3 className="text-xl font-semibold text-slate-800 mb-2 mt-4">4.2 Content Moderation</h3>
              <p className="text-slate-700">
                We reserve the right to remove any content that violates these terms or is deemed inappropriate.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">5. Information Accuracy</h2>
              <p className="text-slate-700">
                While we strive to provide accurate and up-to-date information, credit card terms, fees, and benefits can change. We recommend verifying all information directly with the credit card issuer before making any decisions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">6. Affiliate Links</h2>
              <p className="text-slate-700">
                Some links on our website may be affiliate links. We may receive compensation if you apply for a credit card through our site. This does not affect our editorial independence or the information we provide.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">7. Intellectual Property</h2>
              <p className="text-slate-700">
                All content on BankBuzz.in, including text, graphics, logos, and software, is our property or licensed to us. You may not reproduce, distribute, or create derivative works without our permission.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">8. Prohibited Activities</h2>
              <p className="text-slate-700 mb-3">You agree not to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Use automated systems (bots, scrapers) to access our website</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Interfere with the proper functioning of the website</li>
                <li>Transmit viruses or malicious code</li>
                <li>Violate any applicable laws or regulations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">9. Disclaimer of Warranties</h2>
              <p className="text-slate-700">
                Our service is provided "as is" without warranties of any kind. We do not guarantee that the service will be uninterrupted, secure, or error-free.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">10. Limitation of Liability</h2>
              <p className="text-slate-700">
                To the maximum extent permitted by law, BankBuzz.in shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">11. Changes to Terms</h2>
              <p className="text-slate-700">
                We may modify these terms at any time. Continued use of the website after changes constitutes acceptance of the new terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">12. Governing Law</h2>
              <p className="text-slate-700">
                These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in [Your City], India.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">13. Contact Information</h2>
              <p className="text-slate-700">
                For questions about these Terms of Service, contact us at:
                <br />
                <strong>Email:</strong> legal@bankbuzz.in
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DisclaimerPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="disclaimer-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Home
        </button>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Disclaimer</h1>
          <p className="text-sm text-slate-600 mb-8">Last Updated: January 2026</p>

          <div className="prose prose-slate max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">General Information</h2>
              <p className="text-slate-700">
                The information provided by BankBuzz.in is for general informational purposes only. All information on the site is provided in good faith; however, we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">No Financial Advice</h2>
              <p className="text-slate-700">
                BankBuzz.in is not a financial advisor, and the information on this website should not be considered as financial, investment, or legal advice. The content is for informational and comparison purposes only. You should consult with a qualified financial advisor before making any financial decisions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Credit Card Information</h2>
              <p className="text-slate-700 mb-3">
                The credit card information displayed on our website, including fees, interest rates, rewards, and benefits, is compiled from publicly available sources and credit card issuer websites. However:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Terms and conditions are subject to change without notice</li>
                <li>Actual terms may vary based on your creditworthiness</li>
                <li>Some offers may have expired or been modified</li>
                <li>Always verify current terms directly with the credit card issuer</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Credit Approval</h2>
              <p className="text-slate-700">
                Displaying a credit card on our website does not guarantee approval. Credit card approval is at the sole discretion of the issuing bank and depends on various factors including your credit history, income, and other criteria.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">User Reviews</h2>
              <p className="text-slate-700">
                User reviews and ratings on BankBuzz.in represent individual opinions and experiences. We do not verify the accuracy of user-submitted content. Reviews do not represent the views of BankBuzz.in or its employees.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">External Links</h2>
              <p className="text-slate-700">
                Our website contains links to external websites, including credit card issuer sites. We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party sites or services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Affiliate Relationships</h2>
              <p className="text-slate-700">
                BankBuzz.in may have affiliate relationships with some credit card issuers. This means we may earn a commission if you apply for a credit card through our links. However, this does not influence our editorial content or recommendations.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Errors and Omissions</h2>
              <p className="text-slate-700">
                Despite our best efforts to ensure accuracy, errors or omissions may occur in the information we provide. If you find any inaccurate information, please contact us so we can correct it promptly.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Comparison Limitations</h2>
              <p className="text-slate-700">
                Our comparison tools are designed to help you make informed decisions, but they may not include every credit card available in the market. The comparison is based on publicly available information and standard features.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Responsible Credit Use</h2>
              <p className="text-slate-700">
                Credit cards can be valuable financial tools when used responsibly. We encourage users to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-700">
                <li>Only borrow what you can afford to repay</li>
                <li>Pay your bills on time</li>
                <li>Understand interest rates and fees</li>
                <li>Avoid accumulating unnecessary debt</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">No Guarantee of Benefits</h2>
              <p className="text-slate-700">
                The rewards, cashback, and benefits mentioned are subject to the terms and conditions of each credit card issuer. Actual benefits received may vary based on spending patterns and card usage.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Contact Us</h2>
              <p className="text-slate-700">
                If you have any questions about this disclaimer or need clarification on any information, please contact us at:
                <br />
                <strong>Email:</strong> info@bankbuzz.in
              </p>
            </section>

            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mt-8">
              <p className="text-sm text-amber-800 font-semibold">
                ⚠️ Important: By using BankBuzz.in, you acknowledge that you have read, understood, and agree to this disclaimer. If you do not agree with this disclaimer, please do not use our website.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};